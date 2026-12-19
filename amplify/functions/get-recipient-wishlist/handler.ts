import { GetCommand, ScanCommand } from '@aws-sdk/lib-dynamodb';
import type { Handler } from 'aws-lambda';
import { docClient, getCallerSub, getRequiredEnv } from '../shared/db';

interface GetRecipientWishlistEvent {
  arguments: { groupId: string; targetUserId: string };
  identity?: unknown;
}

/**
 * Returns a target user's wishlist ONLY if the caller is:
 *  - Viewing their own wishlist, OR
 *  - The assigned Secret Santa giver for targetUserId inside groupId.
 */
export const handler: Handler<GetRecipientWishlistEvent> = async (event) => {
  const requesterId = getCallerSub(event.identity);
  const { groupId, targetUserId } = event.arguments;

  if (!groupId || !targetUserId) {
    throw new Error('Authorization details missing.');
  }

  const groupTable = getRequiredEnv('GROUP_TABLE_NAME');
  const drawTable = getRequiredEnv('DRAW_TABLE_NAME');
  const wishlistTable = getRequiredEnv('WISHLIST_TABLE_NAME');

  if (requesterId !== targetUserId) {
    const groupRes = await docClient.send(
      new GetCommand({ TableName: groupTable, Key: { id: groupId } })
    );
    const group = groupRes.Item as
      | { participantIds?: string[]; drawStatus?: string }
      | undefined;

    if (!group || !group.participantIds?.includes(requesterId)) {
      throw new Error('You must belong to this group to view recipient wishlists.');
    }
    if (!group.participantIds?.includes(targetUserId)) {
      throw new Error('Privacy rule: target user is not a participant in this group.');
    }
    if (group.drawStatus !== 'completed') {
      throw new Error(
        'Privacy rule: you can only view the wishlist of your assigned Secret Santa match.'
      );
    }

    const drawRes = await docClient.send(
      new GetCommand({ TableName: drawTable, Key: { groupId } })
    );
    const draw = drawRes.Item as { assignments?: Record<string, string> } | undefined;

    if (!draw?.assignments || draw.assignments[requesterId] !== targetUserId) {
      throw new Error(
        'Privacy rule: you can only view the wishlist of your assigned Secret Santa match.'
      );
    }
  }

  const items: Array<Record<string, unknown>> = [];
  let lastKey: Record<string, unknown> | undefined;
  do {
    const wishlistRes = await docClient.send(
      new ScanCommand({
        TableName: wishlistTable,
        FilterExpression: 'ownerId = :ownerId',
        ExpressionAttributeValues: { ':ownerId': targetUserId },
        ExclusiveStartKey: lastKey,
      })
    );
    if (wishlistRes.Items?.length) {
      items.push(...(wishlistRes.Items as Array<Record<string, unknown>>));
    }
    lastKey = wishlistRes.LastEvaluatedKey as Record<string, unknown> | undefined;
  } while (lastKey);

  return items.map((item) => ({
    id: item.id,
    ownerId: item.ownerId,
    title: item.title,
    price: item.price ?? null,
    link: item.link ?? '',
    description: item.description ?? '',
    preference: item.preference ?? 'General',
  }));
};
