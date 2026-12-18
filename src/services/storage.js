import { createSeedDatabase } from './mockData';

const DB_KEY = 'secret_kringle_mock_db_v1';
const SESSION_KEY = 'secret_kringle_session_user_id_v1';

/**
 * Reads the mock database from localStorage, seeding it on first visit.
 * When AWS Amplify / DynamoDB is connected, services will call backend APIs instead.
 */
export function loadDb() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) {
      const seed = createSeedDatabase();
      localStorage.setItem(DB_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw);
  } catch {
    const seed = createSeedDatabase();
    localStorage.setItem(DB_KEY, JSON.stringify(seed));
    return seed;
  }
}

export function saveDb(nextDb) {
  localStorage.setItem(DB_KEY, JSON.stringify(nextDb));
}

export function resetMockDb() {
  const seed = createSeedDatabase();
  localStorage.setItem(DB_KEY, JSON.stringify(seed));
  return seed;
}

export function getSessionUserId() {
  return localStorage.getItem(SESSION_KEY);
}

export function setSessionUserId(userId) {
  if (userId) {
    localStorage.setItem(SESSION_KEY, userId);
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}
