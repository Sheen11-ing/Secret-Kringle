import { BatchGetCommand, ScanCommand } from '@aws-sdk/lib-dynamodb';
import { docClient } from './db';
import {
  buildInvitePreview,
  hydrateGroupForMember,
  toSafeProfile,
  type GroupRecord,
  type HydratedGroupRecord,
  type SafeUserProfile,
} from './groupPrivacy';

export {
  buildInvitePreview,
  hydrateGroupForMember,
  toSafeProfile,
  type GroupRecord,
  type HydratedGroupRecord,
  type SafeUserProfile,
};

const BATCH_GET_LIMIT = 100;
const MAX_BATCH_RETRIES = 3;

function chunkArray<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

/**
 * Fetches ONLY the requested UserProfile items using BatchGetCommand
 * (never scans or returns all users' profiles).
 */
export async function batchGetProfiles(
  profileTable: string,
  userIds: string[],
  callerId: string
): Promise<Map<string, SafeUserProfile>> {
  const uniqueIds = Array.from(new Set(userIds.filter(Boolean)));
  const result = new Map<string, SafeUserProfile>();
  if (uniqueIds.length === 0) return result;

  for (const chunk of chunkArray(uniqueIds, BATCH_GET_LIMIT)) {
    let requestItems: Record<
      string,
      {
        Keys: Array<Record<string, string>>;
        ProjectionExpression: string;
        ExpressionAttributeNames: Record<string, string>;
      }
    > = {
      [profileTable]: {
        Keys: chunk.map((id) => ({ id })),
        ProjectionExpression: 'id, #name, email, city, interests, avatarColor',
        ExpressionAttributeNames: { '#name': 'name' },
      },
    };

    for (let attempt = 0; attempt <= MAX_BATCH_RETRIES; attempt += 1) {
      const response = await docClient.send(
        new BatchGetCommand({ RequestItems: requestItems })
      );
      const items = response.Responses?.[profileTable] ?? [];
      for (const item of items) {
        const safe = toSafeProfile(item as Record<string, unknown>, callerId);
        result.set(safe.id, safe);
      }

      const unprocessed = response.UnprocessedKeys?.[profileTable]?.Keys;
      if (!unprocessed || unprocessed.length === 0) break;
      requestItems = {
        [profileTable]: {
          Keys: unprocessed as Array<Record<string, string>>,
          ProjectionExpression: 'id, #name, email, city, interests, avatarColor',
          ExpressionAttributeNames: { '#name': 'name' },
        },
      };
    }
  }

  return result;
}

/**
 * Fetches ONLY a boolean flag indicating whether any participant in each group
 * has revealed their Secret Santa assignment. Never returns assignment mappings.
 */
export async function batchGetHasRevealed(
  drawTable: string,
  groupIds: string[]
): Promise<Map<string, boolean>> {
  const uniqueIds = Array.from(new Set(groupIds.filter(Boolean)));
  const result = new Map<string, boolean>();
  if (uniqueIds.length === 0) return result;

  for (const chunk of chunkArray(uniqueIds, BATCH_GET_LIMIT)) {
    let requestItems: Record<
      string,
      { Keys: Array<Record<string, string>>; ProjectionExpression: string }
    > = {
      [drawTable]: {
        Keys: chunk.map((groupId) => ({ groupId })),
        ProjectionExpression: 'groupId, revealedUserIds',
      },
    };

    for (let attempt = 0; attempt <= MAX_BATCH_RETRIES; attempt += 1) {
      const response = await docClient.send(
        new BatchGetCommand({ RequestItems: requestItems })
      );
      const items = response.Responses?.[drawTable] ?? [];
      for (const item of items) {
        const groupId = String(item.groupId);
        const revealed = Array.isArray(item.revealedUserIds) ? item.revealedUserIds : [];
        result.set(groupId, revealed.length > 0);
      }

      const unprocessed = response.UnprocessedKeys?.[drawTable]?.Keys;
      if (!unprocessed || unprocessed.length === 0) break;
      requestItems = {
        [drawTable]: {
          Keys: unprocessed as Array<Record<string, string>>,
          ProjectionExpression: 'groupId, revealedUserIds',
        },
      };
    }
  }

  return result;
}

/**
 * Paginated scan for a single group matching an exact invite code.
 */
export async function findGroupByInviteCode(
  groupTable: string,
  cleanCode: string
): Promise<GroupRecord | undefined> {
  let lastKey: Record<string, unknown> | undefined;
  do {
    const scanRes = await docClient.send(
      new ScanCommand({
        TableName: groupTable,
        FilterExpression: 'inviteCode = :code',
        ExpressionAttributeValues: { ':code': cleanCode },
        ExclusiveStartKey: lastKey,
      })
    );
    const match = scanRes.Items?.[0] as GroupRecord | undefined;
    if (match) return match;
    lastKey = scanRes.LastEvaluatedKey as Record<string, unknown> | undefined;
  } while (lastKey);

  return undefined;
}

/**
 * Paginated scan returning ONLY groups where callerId is in participantIds.
 */
export async function findGroupsForParticipant(
  groupTable: string,
  callerId: string
): Promise<GroupRecord[]> {
  const groups: GroupRecord[] = [];
  let lastKey: Record<string, unknown> | undefined;
  do {
    const scanRes = await docClient.send(
      new ScanCommand({
        TableName: groupTable,
        FilterExpression: 'contains(participantIds, :uid)',
        ExpressionAttributeValues: { ':uid': callerId },
        ExclusiveStartKey: lastKey,
      })
    );
    if (scanRes.Items?.length) {
      groups.push(...(scanRes.Items as GroupRecord[]));
    }
    lastKey = scanRes.LastEvaluatedKey as Record<string, unknown> | undefined;
  } while (lastKey);

  return groups.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}
