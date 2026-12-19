import { GetCommand } from '@aws-sdk/lib-dynamodb';
import type { Handler } from 'aws-lambda';
import { docClient, getCallerSub, getRequiredEnv } from '../shared/db';
import {
  batchGetHasRevealed,
  batchGetProfiles,
  findGroupsForParticipant,
  hydrateGroupForMember,
  type GroupRecord,
  type HydratedGroupRecord,
} from '../shared/groupHydration';

interface GetGroupsEvent {
  info?: { fieldName?: string };
  arguments?: { groupId?: string };
  identity?: unknown;
}

/**
 * Read-only server-side group queries enforcing Cognito caller authorization.
 * - getMyGroups: returns ONLY groups where the caller's Cognito sub is a participant.
 * - getGroupDetails: returns group details ONLY if the caller is a participant.
 * Never returns all groups or all users' profiles.
 */
export const handler: Handler<
  GetGroupsEvent,
  HydratedGroupRecord | HydratedGroupRecord[]
> = async (event) => {
  const callerId = getCallerSub(event.identity);
  const groupTable = getRequiredEnv('GROUP_TABLE_NAME');
  const profileTable = getRequiredEnv('PROFILE_TABLE_NAME');
  const drawTable = getRequiredEnv('DRAW_TABLE_NAME');

  const fieldName = event.info?.fieldName;

  if (fieldName === 'getMyGroups') {
    const myGroups = await findGroupsForParticipant(groupTable, callerId);
    if (myGroups.length === 0) {
      return [];
    }

    const memberIds = myGroups.flatMap((g) => g.participantIds ?? []);
    const groupIds = myGroups.map((g) => g.id);

    const [profileMap, revealedMap] = await Promise.all([
      batchGetProfiles(profileTable, memberIds, callerId),
      batchGetHasRevealed(drawTable, groupIds),
    ]);

    return myGroups.map((group) =>
      hydrateGroupForMember(group, callerId, profileMap, revealedMap.get(group.id) ?? false)
    );
  }

  if (fieldName === 'getGroupDetails') {
    const groupId = event.arguments?.groupId?.trim();
    if (!groupId) {
      throw new Error('groupId is required.');
    }

    const groupRes = await docClient.send(
      new GetCommand({ TableName: groupTable, Key: { id: groupId } })
    );
    const group = groupRes.Item as GroupRecord | undefined;
    if (!group) {
      throw new Error('Christmas group not found.');
    }

    const participantIds = Array.isArray(group.participantIds) ? group.participantIds : [];
    if (!participantIds.includes(callerId)) {
      throw new Error('Access denied: you are not a member of this Christmas group.');
    }

    const [profileMap, revealedMap] = await Promise.all([
      batchGetProfiles(profileTable, participantIds, callerId),
      batchGetHasRevealed(drawTable, [group.id]),
    ]);

    return hydrateGroupForMember(
      group,
      callerId,
      profileMap,
      revealedMap.get(group.id) ?? false
    );
  }

  throw new Error(`Unsupported group query: ${String(fieldName)}`);
};
