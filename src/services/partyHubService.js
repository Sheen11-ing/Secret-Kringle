import { CHRISTMAS_QUIZ_QUESTIONS } from './mockData';
import { loadDb, saveDb } from './storage';

export async function getPartyHubData() {
  const db = loadDb();
  return db.partyHub;
}

export async function addPotluckItem({ item, category, userId, userName }) {
  const cleanItem = item.trim();
  if (!cleanItem) {
    throw new Error('Please enter a food or drink item.');
  }
  if (!userId) {
    throw new Error('Please log in to claim a potluck item.');
  }

  const db = loadDb();
  const duplicate = db.partyHub.potluck.find(
    (entry) => entry.item.toLowerCase() === cleanItem.toLowerCase()
  );
  if (duplicate) {
    throw new Error(
      `"${duplicate.item}" is already being brought by ${duplicate.broughtByName}! Pick another dish so there are no duplicates.`
    );
  }

  const nextEntry = {
    id: `pot-${Date.now()}`,
    item: cleanItem,
    category: category || 'Main Dish',
    broughtById: userId,
    broughtByName: userName,
  };

  db.partyHub.potluck.unshift(nextEntry);
  saveDb(db);
  return db.partyHub.potluck;
}

export async function removePotluckItem(itemId, userId) {
  const db = loadDb();
  db.partyHub.potluck = db.partyHub.potluck.filter(
    (entry) => !(entry.id === itemId && entry.broughtById === userId)
  );
  saveDb(db);
  return db.partyHub.potluck;
}

export async function addPhotoChallengeEntry({ challenge, caption, imageUrl, submittedBy }) {
  const cleanCaption = caption.trim();
  const cleanUrl = imageUrl.trim();
  if (!cleanCaption) throw new Error('Please add a short photo caption.');
  if (!cleanUrl) throw new Error('Please provide an image URL or upload a local photo preview.');

  const db = loadDb();
  db.partyHub.photos.unshift({
    id: `ph-${Date.now()}`,
    challenge: challenge || 'Festive Moment',
    caption: cleanCaption,
    imageUrl: cleanUrl,
    submittedBy: submittedBy || 'Festive Guest',
  });
  saveDb(db);
  return db.partyHub.photos;
}

export async function addSharedMediaLink({ type, title, url, sharedBy }) {
  const cleanTitle = title.trim();
  const cleanUrl = url.trim();
  if (!cleanTitle) throw new Error('Please enter a song, playlist, or movie title.');
  if (!cleanUrl || (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://'))) {
    throw new Error('Please enter a valid link starting with http:// or https://');
  }

  const db = loadDb();
  db.partyHub.mediaLinks.unshift({
    id: `med-${Date.now()}`,
    type: type || 'Music Playlist',
    title: cleanTitle,
    url: cleanUrl,
    sharedBy: sharedBy || 'Festive Guest',
  });
  saveDb(db);
  return db.partyHub.mediaLinks;
}

export async function addAnonymousMessage({ text, tag }) {
  const cleanText = text.trim();
  if (!cleanText || cleanText.length < 4) {
    throw new Error('Write at least a few words for your festive message.');
  }

  const db = loadDb();
  db.partyHub.anonymousMessages.unshift({
    id: `msg-${Date.now()}`,
    text: cleanText,
    tag: tag || 'Festive Cheer',
    createdAt: new Date().toISOString(),
  });
  saveDb(db);
  return db.partyHub.anonymousMessages;
}

export function getQuizQuestions() {
  return CHRISTMAS_QUIZ_QUESTIONS;
}
