const DB_KEY = 'secret_kringle_app_db_v1';
const SESSION_KEY = 'secret_kringle_session_user_id_v1';

function createEmptyDatabase() {
  return {
    users: [],
    groups: [],
    wishlists: {},
    draws: {},
    partyHub: {
      potluck: [],
      photos: [],
      mediaLinks: [],
      anonymousMessages: [],
    },
  };
}

/**
 * Reads local fallback storage cleanly when AWS Amplify outputs are absent.
 * When AWS Amplify / DynamoDB is connected, services call backend APIs directly.
 */
export function loadDb() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) {
      const empty = createEmptyDatabase();
      localStorage.setItem(DB_KEY, JSON.stringify(empty));
      return empty;
    }
    return JSON.parse(raw);
  } catch {
    const empty = createEmptyDatabase();
    localStorage.setItem(DB_KEY, JSON.stringify(empty));
    return empty;
  }
}

export function saveDb(nextDb) {
  localStorage.setItem(DB_KEY, JSON.stringify(nextDb));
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
