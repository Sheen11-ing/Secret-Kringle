import { getSessionUserId, loadDb, saveDb, setSessionUserId } from './storage';

function sanitizeUser(user) {
  if (!user) return null;
  const { password: _password, ...safeUser } = user;
  return safeUser;
}

/**
 * Mock Auth Service — mirrors logical Cognito functions so backend integration
 * only replaces implementations in this file.
 */
export async function signUp({ name, email, password, city = '', interests = '' }) {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim();

  if (!cleanName) {
    throw new Error('Please enter your full name.');
  }
  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw new Error('Please enter a valid email address.');
  }
  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  const db = loadDb();
  const existing = db.users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (existing) {
    throw new Error('An account with this email already exists. Try logging in instead.');
  }

  const newUser = {
    id: `u-${Date.now()}`,
    name: cleanName,
    email: cleanEmail,
    password,
    city: city.trim() || 'Remote North Pole',
    interests: interests.trim() || 'Festive surprises, warm drinks',
    avatarColor: '#1b4332',
  };

  db.users.push(newUser);
  db.wishlists[newUser.id] = [];
  saveDb(db);
  setSessionUserId(newUser.id);
  return sanitizeUser(newUser);
}

export async function signIn({ email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) {
    throw new Error('Please enter both your email and password.');
  }

  const db = loadDb();
  const matched = db.users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (!matched || matched.password !== password) {
    throw new Error('Invalid email or password. (Tip: use the Demo Login button to explore!)');
  }

  setSessionUserId(matched.id);
  return sanitizeUser(matched);
}

export async function signInAsDemoUser(userId = 'u-alex') {
  const db = loadDb();
  const matched = db.users.find((u) => u.id === userId) || db.users[0];
  setSessionUserId(matched.id);
  return sanitizeUser(matched);
}

export async function signOut() {
  setSessionUserId(null);
}

export async function getCurrentUser() {
  const sessionId = getSessionUserId();
  if (!sessionId) return null;
  const db = loadDb();
  const user = db.users.find((u) => u.id === sessionId);
  return sanitizeUser(user);
}

export async function updateProfile(userId, updates) {
  const db = loadDb();
  const index = db.users.findIndex((u) => u.id === userId);
  if (index === -1) {
    throw new Error('User account not found.');
  }

  const cleanName = updates.name?.trim();
  if (!cleanName) {
    throw new Error('Display name cannot be empty.');
  }

  db.users[index] = {
    ...db.users[index],
    name: cleanName,
    city: updates.city?.trim() || '',
    interests: updates.interests?.trim() || '',
  };

  saveDb(db);
  return sanitizeUser(db.users[index]);
}

export async function getDemoAccounts() {
  const db = loadDb();
  return db.users.map(sanitizeUser);
}
