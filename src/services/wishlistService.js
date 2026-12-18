import { loadDb, saveDb } from './storage';

export async function getMyWishlist(userId) {
  if (!userId) return [];
  const db = loadDb();
  return db.wishlists[userId] || [];
}

/**
 * Retrieves a recipient's wishlist ONLY if the requester is authorized
 * (either viewing their own wishlist or assigned to that recipient in the group).
 */
export async function getAuthorizedRecipientWishlist(groupId, requesterId, targetUserId) {
  if (!requesterId || !targetUserId) {
    throw new Error('Authorization details missing.');
  }

  const db = loadDb();
  if (requesterId === targetUserId) {
    return db.wishlists[targetUserId] || [];
  }

  const group = db.groups.find((g) => g.id === groupId);
  const draw = db.draws[groupId];

  if (!group || !group.participantIds.includes(requesterId)) {
    throw new Error('You must belong to this group to view recipient wishlists.');
  }
  if (!draw || draw.assignments[requesterId] !== targetUserId) {
    throw new Error('Privacy rule: you can only view the wishlist of your assigned Secret Santa match.');
  }

  return db.wishlists[targetUserId] || [];
}

export async function saveWishlistItem(userId, item) {
  if (!userId) {
    throw new Error('Please log in to manage your wishlist.');
  }

  const title = item.title?.trim();
  const price = item.price !== '' && item.price !== undefined ? Number(item.price) : null;

  if (!title) {
    throw new Error('Please enter a gift name.');
  }
  if (price !== null && (Number.isNaN(price) || price < 0)) {
    throw new Error('Estimated price must be a positive number.');
  }

  const db = loadDb();
  const existingList = db.wishlists[userId] || [];

  const normalized = {
    id: item.id || `w-${Date.now()}`,
    title,
    price,
    link: item.link?.trim() || '',
    description: item.description?.trim() || '',
    preference: item.preference?.trim() || 'General',
  };

  const index = existingList.findIndex((entry) => entry.id === normalized.id);
  if (index >= 0) {
    existingList[index] = normalized;
  } else {
    existingList.unshift(normalized);
  }

  db.wishlists[userId] = existingList;
  saveDb(db);
  return existingList;
}

export async function deleteWishlistItem(userId, itemId) {
  if (!userId) throw new Error('Please log in first.');
  const db = loadDb();
  const existingList = db.wishlists[userId] || [];
  db.wishlists[userId] = existingList.filter((item) => item.id !== itemId);
  saveDb(db);
  return db.wishlists[userId];
}
