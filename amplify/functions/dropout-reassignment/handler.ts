import { GetCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import type { Handler } from 'aws-lambda';
import { docClient, getCallerSub, getRequiredEnv } from '../shared/db';
import {
  spliceDropoutAssignment,
  type AssignmentMap,
  type ExclusionRule,
} from '../shared/matching';

interface DropoutEvent {
  arguments: { groupId: string; droppedUserId: string };
  identity?: unknown;
}

/**
 * Controlled dropout reassignment that splices only the affected link
 * (prevGiver -> droppedUser -> nextReceiver => prevGiver -> nextReceiver).
 */
export const handler: Handler<DropoutEvent> = async (event) => {
  const organizerId = getCallerSub(event.identity);
  const { groupId, droppedUserId } = event.arguments;
  if (!groupId || !droppedUserId) {
    throw new Error('groupId and droppedUserId are required.');
  }

  const groupTable = getRequiredEnv('GROUP_TABLE_NAME');
  const drawTable = getRequiredEnv('DRAW_TABLE_NAME');

  const groupRes = await docClient.send(
    new GetCommand({ TableName: groupTable, Key: { id: groupId } })
  );
  const group = groupRes.Item as
    | {
        id: string;
        organizerId: string;
        participantIds: string[];
        exclusions?: ExclusionRule[];
      }
    | undefined;

  if (!group) throw new Error('Group not found.');
  if (group.organizerId !== organizerId) {
    throw new Error('Only the group organizer can manage dropout reassignment.');
  }

  const drawRes = await docClient.send(
    new GetCommand({ TableName: drawTable, Key: { groupId } })
  );
  const draw = drawRes.Item as
    | { assignments: AssignmentMap; revealedUserIds?: string[] }
    | undefined;

  if (!draw) {
    throw new Error('No active draw found for this group.');
  }

  const result = spliceDropoutAssignment({
    participantIds: group.participantIds,
    exclusions: group.exclusions ?? [],
    assignments: draw.assignments,
    revealedUserIds: draw.revealedUserIds ?? [],
    droppedUserId,
    organizerId,
  });

  await docClient.send(
    new UpdateCommand({
      TableName: drawTable,
      Key: { groupId },
      UpdateExpression: 'SET assignments = :a, revealedUserIds = :r',
      ExpressionAttributeValues: {
        ':a': result.updatedAssignments,
        ':r': result.updatedRevealedUserIds,
      },
    })
  );

  await docClient.send(
    new UpdateCommand({
      TableName: groupTable,
      Key: { id: groupId },
      UpdateExpression: 'SET participantIds = :p',
      ExpressionAttributeValues: { ':p': result.updatedParticipantIds },
    })
  );

  return {
    removedUserId: result.removedUserId,
    reassignedGiverCount: result.reassignedGiverCount,
  };
};
