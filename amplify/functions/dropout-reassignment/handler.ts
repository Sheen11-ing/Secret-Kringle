import { GetCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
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
        drawStatus?: string;
      }
    | undefined;

  if (!group) throw new Error('Group not found.');
  if (group.organizerId !== organizerId) {
    throw new Error('Only the group organizer can manage dropout reassignment.');
  }
  if (group.drawStatus !== 'completed') {
    throw new Error('No active draw found for this group.');
  }
  if (!group.participantIds.includes(droppedUserId)) {
    throw new Error('That participant does not belong to this group.');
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
    new TransactWriteCommand({
      TransactItems: [
        {
          Update: {
            TableName: drawTable,
            Key: { groupId },
            UpdateExpression: 'SET assignments = :a, revealedUserIds = :r',
            ConditionExpression: 'attribute_exists(groupId)',
            ExpressionAttributeValues: {
              ':a': result.updatedAssignments,
              ':r': result.updatedRevealedUserIds,
            },
          },
        },
        {
          Update: {
            TableName: groupTable,
            Key: { id: groupId },
            UpdateExpression: 'SET participantIds = :p, updatedAt = :u',
            ConditionExpression: 'attribute_exists(id) AND organizerId = :o AND drawStatus = :completed',
            ExpressionAttributeValues: {
              ':p': result.updatedParticipantIds,
              ':u': new Date().toISOString(),
              ':o': organizerId,
              ':completed': 'completed',
            },
          },
        },
      ],
    })
  );
  return {
    removedUserId: result.removedUserId,
    reassignedGiverCount: result.reassignedGiverCount,
  };
};
