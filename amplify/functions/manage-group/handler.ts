import { GetCommand, PutCommand, ScanCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import type { Handler } from 'aws-lambda';
import { docClient, getCallerSub, getRequiredEnv } from '../shared/db';
import { generateInviteCode, type ExclusionRule } from '../shared/matching';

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

interface GroupRecord {
  id: string;
  name: string;
  inviteCode: string;
  budget: number;
  exchangeDate: string;
  description: string;
  organizerId: string;
  participantIds: string[];
  exclusions: ExclusionRule[];
  drawStatus: 'pending' | 'completed';
  createdAt: string;
}

/**
 * Unified server-side group operations enforcing invite codes, organizer checks,
 * and post-draw locks (mirroring src/services/groupService.js).
 */
export const handler: Handler<ManageGroupEvent> = async (event) => {
  const callerId = getCallerSub(event.identity);
  const args = event.arguments;
  const groupTable = getRequiredEnv('GROUP_TABLE_NAME');

  if (args.action === 'createGroup') {
    const cleanName = args.name?.trim() ?? '';
    const numericBudget = Number(args.budget);
    if (cleanName.length < 3) throw new Error('Group name must be at least 3 characters long.');
    if (!numericBudget || numericBudget <= 0) {
      throw new Error('Please enter a valid positive gift budget.');
    }
    if (!args.exchangeDate) throw new Error('Please choose an exchange date.');

    const now = new Date().toISOString();
    const newGroup: GroupRecord = {
      id: `grp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: cleanName,
      inviteCode: generateInviteCode(cleanName),
      budget: numericBudget,
      exchangeDate: args.exchangeDate,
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
      })
    );
    return newGroup;
  }

  if (args.action === 'lookupByCode' || args.action === 'joinGroup') {
    const cleanCode = args.inviteCode?.trim().toUpperCase() ?? '';
    if (!cleanCode) throw new Error('Please enter an invitation code.');

    const scanRes = await docClient.send(
      new ScanCommand({
        TableName: groupTable,
        FilterExpression: 'inviteCode = :code',
        ExpressionAttributeValues: { ':code': cleanCode },
      })
    );
    const group = scanRes.Items?.[0] as GroupRecord | undefined;
    if (!group) {
      throw new Error(`No group found matching invite code "${cleanCode}".`);
    }

    if (args.action === 'lookupByCode') {
      return group;
    }

    if (!group.participantIds.includes(callerId)) {
      if (group.drawStatus === 'completed') {
        throw new Error(
          'This group has already completed its Secret Santa draw. Ask the organizer before joining late.'
        );
      }
      const nextParticipants = [...group.participantIds, callerId];
      await docClient.send(
        new UpdateCommand({
          TableName: groupTable,
          Key: { id: group.id },
          UpdateExpression: 'SET participantIds = :p, updatedAt = :u',
          ExpressionAttributeValues: {
            ':p': nextParticipants,
            ':u': new Date().toISOString(),
          },
        })
      );
      group.participantIds = nextParticipants;
    }
    return group;
  }

  // Organizer-only mutations require groupId
  if (!args.groupId) throw new Error('groupId is required.');
  const groupRes = await docClient.send(
    new GetCommand({ TableName: groupTable, Key: { id: args.groupId } })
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
    if (!numericBudget || numericBudget <= 0) {
      throw new Error('Budget must be greater than zero.');
    }
    if (!args.exchangeDate) throw new Error('Exchange date is required.');

    const description = args.description?.trim() ?? group.description;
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
          ':d': args.exchangeDate,
          ':desc': description,
          ':u': new Date().toISOString(),
        },
      })
    );
    return { ...group, name: cleanName, budget: numericBudget, exchangeDate: args.exchangeDate, description };
  }

  if (args.action === 'addExclusion') {
    const { personA, personB } = args;
    if (!personA || !personB || personA === personB) {
      throw new Error('Please choose two different participants for an exclusion rule.');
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
    return { ...group, exclusions: nextExclusions };
  }

  if (args.action === 'removeExclusion') {
    if (!args.exclusionId) throw new Error('exclusionId is required.');
    const nextExclusions = (group.exclusions ?? []).filter((ex) => ex.id !== args.exclusionId);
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
    return { ...group, exclusions: nextExclusions };
  }

  throw new Error(`Unsupported group action: ${String(args.action)}`);
};
