import { GetCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import type { Handler } from 'aws-lambda';
import { docClient, getCallerSub, getRequiredEnv } from '../shared/db';

interface GetMyAssignmentEvent {
  arguments: { groupId: string };
  identity?: unknown;
}

/**
 * Privately retrieves ONLY the authenticated Cognito caller's assigned recipient.
 */
export const handler: Handler<GetMyAssignmentEvent> = async (event) => {
  const currentUserId = getCallerSub(event.identity);
  const { groupId } = event.arguments;
  if (!groupId) {
    throw new Error('groupId is required.');
  }

  const groupTable = getRequiredEnv('GROUP_TABLE_NAME');
  const drawTable = getRequiredEnv('DRAW_TABLE_NAME');
  const profileTable = getRequiredEnv('PROFILE_TABLE_NAME');

  const groupRes = await docClient.send(
    new GetCommand({ TableName: groupTable, Key: { id: groupId } })
  );
  const group = groupRes.Item as
    | { id: string; participantIds: string[]; drawStatus?: string }
    | undefined;

  if (!group) {
    throw new Error('Group not found.');
  }
  if (!group.participantIds.includes(currentUserId)) {
    throw new Error('Access denied: you are not a participant in this group.');
  }
  if (group.drawStatus !== 'completed') {
    return null;
  }

  const drawRes = await docClient.send(
    new GetCommand({ TableName: drawTable, Key: { groupId } })
  );
  const draw = drawRes.Item as
    | {
        generatedAt: string;
        revealedUserIds?: string[];
        assignments?: Record<string, string>;
      }
    | undefined;

  if (!draw?.assignments) {
    return null;
  }

  const recipientId = draw.assignments[currentUserId];
  if (!recipientId) {
    return null;
  }

  const existingRevealed = draw.revealedUserIds ?? [];
  if (!existingRevealed.includes(currentUserId)) {
    let revealedList = existingRevealed;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      if (revealedList.includes(currentUserId)) break;
      const nextRevealed = [...revealedList, currentUserId];
      try {
        await docClient.send(
          new UpdateCommand({
            TableName: drawTable,
            Key: { groupId },
            UpdateExpression: 'SET revealedUserIds = :revealed',
            ConditionExpression:
              'attribute_not_exists(revealedUserIds) OR revealedUserIds = :expected',
            ExpressionAttributeValues: {
              ':revealed': nextRevealed,
              ':expected': revealedList,
            },
          })
        );
        break;
      } catch (err) {
        const isConflict =
          typeof err === 'object' &&
          err !== null &&
          'name' in err &&
          (err as { name?: string }).name === 'ConditionalCheckFailedException';
        if (!isConflict || attempt === 2) {
          throw err;
        }
        const latestDrawRes = await docClient.send(
          new GetCommand({ TableName: drawTable, Key: { groupId } })
        );
        const latestDraw = latestDrawRes.Item as { revealedUserIds?: string[] } | undefined;
        revealedList = latestDraw?.revealedUserIds ?? [];
      }
    }
  }

  const recipientRes = await docClient.send(
    new GetCommand({ TableName: profileTable, Key: { id: recipientId } })
  );
  const recipient = recipientRes.Item as
    | {
        id: string;
        name: string;
        email?: string;
        city?: string;
        interests?: string;
        avatarColor?: string;
      }
    | undefined;

  if (!recipient) {
    throw new Error('Assigned recipient record could not be found.');
  }

  return {
    groupId,
    generatedAt: draw.generatedAt,
    recipient: {
      id: recipient.id,
      name: recipient.name,
      email: '',
      city: recipient.city ?? '',
      interests: recipient.interests ?? '',
      avatarColor: recipient.avatarColor ?? '#1b4332',
    },
  };
};
