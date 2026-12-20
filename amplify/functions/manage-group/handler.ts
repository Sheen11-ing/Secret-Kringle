import { GetCommand, PutCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import type { Handler } from 'aws-lambda';
import { docClient, getCallerSub, getRequiredEnv } from '../shared/db.ts';
import {
  batchGetHasRevealed,
  batchGetProfiles,
  buildInvitePreview,
  findGroupByInviteCode,
  hydrateGroupForMember,
  type GroupRecord,
  type HydratedGroupRecord,
} from '../shared/groupHydration.ts';
import { generateInviteCode, normalizeInviteCode } from '../shared/matching.ts';

type ManageGroupAction =
  | 'createGroup'
  | 'lookupByCode'
  | 'joinGroup'
  | 'updateSettings'
  | 'addExclusion'
  | 'removeExclusion';

interface ManageGroupEvent {
  arguments: {
    action: ManageGroupAction;
    groupId?: string;
    inviteCode?: string;
    name?: string;
    budget?: number;
    exchangeDate?: string;
    description?: string;
    personA?: string;
    personB?: string;
    exclusionId?: string;
  };
  identity?: unknown;
}

const MAX_JOIN_RETRIES = 3;

function isConditionalCheckFailed(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'name' in err &&
    (err as { name?: string }).name === 'ConditionalCheckFailedException'
  );
}

async function hydrateForCaller(
  group: GroupRecord,
  callerId: string,
  profileTable: string,
  drawTable: string
): Promise<HydratedGroupRecord> {
  const [profileMap, revealedMap] = await Promise.all([
    batchGetProfiles(profileTable, group.participantIds ?? [], callerId),
    batchGetHasRevealed(drawTable, [group.id]),
  ]);
  return hydrateGroupForMember(
    group,
    callerId,
    profileMap,
    revealedMap.get(group.id) ?? false
  );
}

/**
 * Unified server-side group mutations enforcing Cognito caller identity,
 * invite codes, organizer checks, participant validation on exclusions,
 * and post-draw locks.
 */
export const handler: Handler<ManageGroupEvent, HydratedGroupRecord> = async (event) => {
  const callerId = getCallerSub(event.identity);
  const args = event.arguments;
  const groupTable = getRequiredEnv('GROUP_TABLE_NAME');
  const profileTable = getRequiredEnv('PROFILE_TABLE_NAME');
  const drawTable = getRequiredEnv('DRAW_TABLE_NAME');

  if (args.action === 'createGroup') {
    const cleanName = args.name?.trim() ?? '';
    const numericBudget = Number(args.budget);

    if (!cleanName) throw new Error('Group name cannot be empty.');
    if (!numericBudget || numericBudget <= 0) {
      throw new Error('Budget must be greater than zero.');
    }
    if (!args.exchangeDate?.trim()) {
      throw new Error('Please choose an exchange date.');
    }

    const now = new Date().toISOString();
    const newGroup: GroupRecord = {
      id: `grp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: cleanName,
      inviteCode: generateInviteCode(cleanName),
      budget: numericBudget,
      exchangeDate: args.exchangeDate.trim(),
      description: args.description?.trim() ?? '',
      organizerId: callerId,
      participantIds: [callerId],
      exclusions: [],
      drawStatus: 'pending',
      createdAt: now,
    };

    await docClient.send(
      new PutCommand({
        TableName: groupTable,
        Item: { ...newGroup, updatedAt: now },
        ConditionExpression: 'attribute_not_exists(id)',
      })
    );

    console.info('manageGroup createGroup succeeded', {
      groupTable,
      groupId: newGroup.id,
      inviteCodeLength: newGroup.inviteCode.length,
    });

    const profileMap = await batchGetProfiles(profileTable, [callerId], callerId);
    return hydrateGroupForMember(newGroup, callerId, profileMap, false);
  }
  if (args.action === 'lookupByCode') {
    const cleanCode = normalizeInviteCode(args.inviteCode ?? '');
    if (!cleanCode) throw new Error('Please enter an invitation code.');

    const group = await findGroupByInviteCode(groupTable, cleanCode);
    if (!group) {
      console.warn('manageGroup lookupByCode not found', {
        groupTable,
        codeLength: cleanCode.length,
      });
      throw new Error(`No group found matching invite code "${cleanCode}".`);
    }

    const participantIds = Array.isArray(group.participantIds) ? group.participantIds : [];
    const isMember = participantIds.includes(callerId);
    console.info('manageGroup lookupByCode succeeded', {
      groupTable,
      groupId: group.id,
      isMember,
    });

    if (isMember) {
      return hydrateForCaller(group, callerId, profileTable, drawTable);
    }

    // Non-members only receive a minimal safe preview (no participant IDs, emails, or exclusions).
    const profileMap = await batchGetProfiles(profileTable, [group.organizerId], callerId);
    return buildInvitePreview(group, profileMap.get(group.organizerId));
  }

  if (args.action === 'joinGroup') {
    const cleanCode = normalizeInviteCode(args.inviteCode ?? '');
    if (!cleanCode) throw new Error('Please enter an invitation code.');

    const initialGroup = await findGroupByInviteCode(groupTable, cleanCode);
    if (!initialGroup) {
      console.warn('manageGroup joinGroup not found', {
        groupTable,
        codeLength: cleanCode.length,
      });
      throw new Error(`No group found matching invite code "${cleanCode}".`);
    }

    let currentGroup = initialGroup;
    for (let attempt = 0; attempt < MAX_JOIN_RETRIES; attempt += 1) {
      const currentParticipants = Array.isArray(currentGroup.participantIds)
        ? currentGroup.participantIds
        : [];
      if (currentParticipants.includes(callerId)) {
        return hydrateForCaller(currentGroup, callerId, profileTable, drawTable);
      }
      if (currentGroup.drawStatus === 'completed') {
        throw new Error(
          'This group has already completed its Secret Santa draw. Ask the organizer before joining late.'
        );
      }

      const nextParticipants = [...currentParticipants, callerId];
      const now = new Date().toISOString();
      try {
        await docClient.send(
          new UpdateCommand({
            TableName: groupTable,
            Key: { id: currentGroup.id },
            UpdateExpression: 'SET participantIds = :p, updatedAt = :u',
            ConditionExpression: 'drawStatus <> :completed AND participantIds = :expected',
            ExpressionAttributeValues: {
              ':p': nextParticipants,
              ':u': now,
              ':completed': 'completed',
              ':expected': currentParticipants,
            },
          })
        );
        currentGroup = { ...currentGroup, participantIds: nextParticipants };
        return hydrateForCaller(currentGroup, callerId, profileTable, drawTable);
      } catch (err) {
        if (!isConditionalCheckFailed(err) || attempt === MAX_JOIN_RETRIES - 1) {
          if (isConditionalCheckFailed(err)) {
            const latestRes = await docClient.send(
              new GetCommand({ TableName: groupTable, Key: { id: currentGroup.id } })
            );
            const latest = latestRes.Item as GroupRecord | undefined;
            if (latest?.drawStatus === 'completed') {
              throw new Error(
                'This group has already completed its Secret Santa draw. Ask the organizer before joining late.'
              );
            }
          }
          throw err;
        }
        const refreshed = await docClient.send(
          new GetCommand({ TableName: groupTable, Key: { id: currentGroup.id } })
        );
        if (!refreshed.Item) throw new Error('Group not found.');
        currentGroup = refreshed.Item as GroupRecord;
      }
    }

    throw new Error('Could not join group due to concurrent updates. Please try again.');
  }

  // Organizer-only mutations require groupId
  if (!args.groupId?.trim()) throw new Error('groupId is required.');
  const groupRes = await docClient.send(
    new GetCommand({ TableName: groupTable, Key: { id: args.groupId.trim() } })
  );
  const group = groupRes.Item as GroupRecord | undefined;
  if (!group) throw new Error('Group not found.');
  if (group.organizerId !== callerId) {
    throw new Error('Only the group organizer can perform this action.');
  }

  if (args.action === 'updateSettings') {
    const cleanName = args.name?.trim() ?? '';
    const numericBudget = Number(args.budget);
    if (!cleanName) throw new Error('Group name cannot be empty.');
    if (!Number.isFinite(numericBudget) || numericBudget <= 0) {
      throw new Error('Budget must be greater than zero.');
    }
    if (!args.exchangeDate?.trim()) throw new Error('Exchange date is required.');

    const description = args.description?.trim() ?? group.description;
    const exchangeDate = args.exchangeDate.trim();
    await docClient.send(
      new UpdateCommand({
        TableName: groupTable,
        Key: { id: group.id },
        UpdateExpression:
          'SET #name = :n, budget = :b, exchangeDate = :d, description = :desc, updatedAt = :u',
        ExpressionAttributeNames: { '#name': 'name' },
        ExpressionAttributeValues: {
          ':n': cleanName,
          ':b': numericBudget,
          ':d': exchangeDate,
          ':desc': description,
          ':u': new Date().toISOString(),
        },
      })
    );
    const updatedGroup: GroupRecord = {
      ...group,
      name: cleanName,
      budget: numericBudget,
      exchangeDate,
      description,
    };
    return hydrateForCaller(updatedGroup, callerId, profileTable, drawTable);
  }

  if (args.action === 'addExclusion') {
    const { personA, personB } = args;
    if (!personA || !personB || personA === personB) {
      throw new Error('Please choose two different participants for an exclusion rule.');
    }
    const participantIds = Array.isArray(group.participantIds) ? group.participantIds : [];
    if (!participantIds.includes(personA) || !participantIds.includes(personB)) {
      throw new Error('Both people in an exclusion rule must be participants in this group.');
    }

    const revealedMap = await batchGetHasRevealed(drawTable, [group.id]);
    if (revealedMap.get(group.id)) {
      throw new Error(
        'Cannot add new exclusion rules after participants have already revealed their match.'
      );
    }

    const existing = group.exclusions ?? [];
    const duplicate = existing.some(
      (ex) =>
        (ex.personA === personA && ex.personB === personB) ||
        (ex.personA === personB && ex.personB === personA)
    );
    if (duplicate) throw new Error('That exclusion rule is already active.');

    const nextExclusions = [...existing, { id: `ex-${Date.now()}`, personA, personB }];
    await docClient.send(
      new UpdateCommand({
        TableName: groupTable,
        Key: { id: group.id },
        UpdateExpression: 'SET exclusions = :ex, updatedAt = :u',
        ExpressionAttributeValues: {
          ':ex': nextExclusions,
          ':u': new Date().toISOString(),
        },
      })
    );
    return hydrateForCaller({ ...group, exclusions: nextExclusions }, callerId, profileTable, drawTable);
  }

  if (args.action === 'removeExclusion') {
    if (!args.exclusionId) throw new Error('exclusionId is required.');

    const revealedMap = await batchGetHasRevealed(drawTable, [group.id]);
    if (revealedMap.get(group.id)) {
      throw new Error('Exclusion rules cannot be changed after someone reveals their assignment.');
    }

    const existing = group.exclusions ?? [];
    if (!existing.some((ex) => ex.id === args.exclusionId)) {
      throw new Error('Exclusion rule not found.');
    }

    const nextExclusions = existing.filter((ex) => ex.id !== args.exclusionId);

    await docClient.send(
      new UpdateCommand({
        TableName: groupTable,
        Key: { id: group.id },
        UpdateExpression: 'SET exclusions = :ex, updatedAt = :u',
        ExpressionAttributeValues: {
          ':ex': nextExclusions,
          ':u': new Date().toISOString(),
        },
      })
    );

    return hydrateForCaller({ ...group, exclusions: nextExclusions }, callerId, profileTable, drawTable);
  }

  throw new Error(`Unsupported group action: ${String(args.action)}`);
};
