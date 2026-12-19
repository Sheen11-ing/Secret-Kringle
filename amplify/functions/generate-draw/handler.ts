import { GetCommand, PutCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import type { Handler } from 'aws-lambda';
import { docClient, getCallerSub, getRequiredEnv } from '../shared/db';
import { findValidMatching, type ExclusionRule } from '../shared/matching';

interface GenerateDrawEvent {
  arguments: { groupId: string };
  identity?: unknown;
}

/**
 * Generates Secret Santa assignments server-side and stores them in the
 * private Draws table. NEVER returns the full assignment map to the client.
 */
export const handler: Handler<GenerateDrawEvent> = async (event) => {
  const organizerId = getCallerSub(event.identity);
  const { groupId } = event.arguments;
  if (!groupId) {
    throw new Error('groupId is required.');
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

  if (!group) {
    throw new Error('Group not found.');
  }
  if (group.organizerId !== organizerId) {
    throw new Error('Only the group organizer can run the Secret Santa draw.');
  }
  if (!Array.isArray(group.participantIds) || group.participantIds.length < 3) {
    throw new Error('You need at least 3 participants to run a Secret Santa draw.');
  }

  const existingDrawRes = await docClient.send(
    new GetCommand({ TableName: drawTable, Key: { groupId } })
  );
  const existingDraw = existingDrawRes.Item as
    | { revealedUserIds?: string[] }
    | undefined;

  if (existingDraw?.revealedUserIds && existingDraw.revealedUserIds.length > 0) {
    throw new Error(
      'Some participants have already revealed their match. Use controlled dropout reassignment instead of silently redrawing everyone.'
    );
  }

  if (existingDraw) {
    throw new Error('A draw already exists for this group. It cannot be overwritten.');
  }
  const matching = findValidMatching(group.participantIds, group.exclusions ?? []);
  if (!matching) {
    throw new Error(
      'No valid Secret Santa draw is possible with the current exclusion rules. Try removing one or more exclusions or adding another participant.'
    );
  }

  const generatedAt = new Date().toISOString();
  await docClient.send(
    new PutCommand({
      TableName: drawTable,
      Item: {
        groupId,
        generatedAt,
        revealedUserIds: [],
        assignments: matching,
      },
      ConditionExpression: 'attribute_not_exists(groupId)',
    })
  );

  await docClient.send(
    new UpdateCommand({
      TableName: groupTable,
      Key: { id: groupId },
      UpdateExpression: 'SET drawStatus = :status, updatedAt = :u',
      ExpressionAttributeValues: {
        ':status': 'completed',
        ':u': generatedAt,
      },
    })
  );

  return {
    drawStatus: 'completed',
    generatedAt,
    participantCount: group.participantIds.length,
  };
};
