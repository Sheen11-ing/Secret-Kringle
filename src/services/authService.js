import {
  confirmSignUp as amplifyConfirmSignUp,
  fetchUserAttributes,
  getCurrentUser as amplifyGetCurrentUser,
  resendSignUpCode,
  signIn as amplifySignIn,
  signOut as amplifySignOut,
  signUp as amplifySignUp,
} from 'aws-amplify/auth';
import { getDataClient, isAwsBackendEnabled, unwrapGraphql } from './amplifyClient';
import { getSessionUserId, loadDb, saveDb, setSessionUserId } from './storage';

const PENDING_PROFILE_KEY = 'secret_kringle_pending_cognito_profile_v1';

function sanitizeUser(user) {
  if (!user) return null;
  const { password: _password, ...safeUser } = user;
  return safeUser;
}

async function ensureUserProfileRecord(userId, fallback = {}) {
  const client = getDataClient();
  const existing = unwrapGraphql(
    await client.models.UserProfile.get({ id: userId }),
    'Could not load user profile.'
  );
  if (existing) {
    return existing;
  }

  let attrs = {};
  try {
    attrs = await fetchUserAttributes();
  } catch {
    attrs = {};
  }

  const email = fallback.email || attrs.email || '';
  const name = fallback.name || attrs.fullname || email.split('@')[0] || 'Secret Santa Guest';

  const created = unwrapGraphql(
    await client.models.UserProfile.create({
      id: userId,
      name,
      email,
      city: fallback.city || '',
      interests: fallback.interests || '',
      avatarColor: '#1b4332',
    }),
    'Could not initialize user profile.'
  );

  return created;
}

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

  if (isAwsBackendEnabled) {
    if (password.length < 8) {
      throw new Error('Password must be at least 8 characters long for Cognito.');
    }

    const res = await amplifySignUp({
      username: cleanEmail,
      password,
      options: {
        userAttributes: {
          email: cleanEmail,
          fullname: cleanName,
        },
      },
    });

    sessionStorage.setItem(
      PENDING_PROFILE_KEY,
      JSON.stringify({
        email: cleanEmail,
        name: cleanName,
        city: city.trim(),
        interests: interests.trim(),
      })
    );

    if (!res.isSignUpComplete) {
      return {
        needsConfirmation: true,
        email: cleanEmail,
      };
    }

    await amplifySignIn({ username: cleanEmail, password });
    const current = await getCurrentUser();
    return current;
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

export async function confirmSignUpCode({ email, password, code }) {
  const cleanEmail = email.trim().toLowerCase();
  const cleanCode = code.trim();
  if (!cleanCode) {
    throw new Error('Please enter the verification code sent to your email.');
  }

  if (!isAwsBackendEnabled) {
    return getCurrentUser();
  }

  await amplifyConfirmSignUp({
    username: cleanEmail,
    confirmationCode: cleanCode,
  });

  if (password) {
    await amplifySignIn({ username: cleanEmail, password });
    const authUser = await amplifyGetCurrentUser();
    let pending = {};
    try {
      pending = JSON.parse(sessionStorage.getItem(PENDING_PROFILE_KEY) || '{}');
    } catch {
      pending = {};
    }
    const profile = await ensureUserProfileRecord(authUser.userId, pending);
    sessionStorage.removeItem(PENDING_PROFILE_KEY);
    return profile;
  }

  return { confirmed: true };
}

export async function resendConfirmationCode(email) {
  if (!isAwsBackendEnabled) return;
  await resendSignUpCode({ username: email.trim().toLowerCase() });
}

export async function signIn({ email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) {
    throw new Error('Please enter both your email and password.');
  }

  if (isAwsBackendEnabled) {
    const res = await amplifySignIn({ username: cleanEmail, password });
    if (!res.isSignedIn) {
      throw new Error(
        `Additional sign-in step required (${res.nextStep?.signInStep || 'CONFIRM_SIGN_UP'}).`
      );
    }

    const authUser = await amplifyGetCurrentUser();
    let pending = {};
    try {
      pending = JSON.parse(sessionStorage.getItem(PENDING_PROFILE_KEY) || '{}');
    } catch {
      pending = {};
    }
    const profile = await ensureUserProfileRecord(authUser.userId, {
      ...pending,
      email: cleanEmail,
    });
    sessionStorage.removeItem(PENDING_PROFILE_KEY);
    return profile;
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
  if (isAwsBackendEnabled) {
    throw new Error('Demo accounts are disabled when connected to live Amazon Cognito.');
  }
  const db = loadDb();
  const matched = db.users.find((u) => u.id === userId) || db.users[0];
  setSessionUserId(matched.id);
  return sanitizeUser(matched);
}

export async function signOut() {
  if (isAwsBackendEnabled) {
    await amplifySignOut();
    return;
  }
  setSessionUserId(null);
}

export async function getCurrentUser() {
  if (isAwsBackendEnabled) {
    try {
      const authUser = await amplifyGetCurrentUser();
      return await ensureUserProfileRecord(authUser.userId);
    } catch {
      return null;
    }
  }

  const sessionId = getSessionUserId();
  if (!sessionId) return null;
  const db = loadDb();
  const user = db.users.find((u) => u.id === sessionId);
  return sanitizeUser(user);
}

export async function updateProfile(userId, updates) {
  const cleanName = updates.name?.trim();
  if (!cleanName) {
    throw new Error('Display name cannot be empty.');
  }

  if (isAwsBackendEnabled) {
    const client = getDataClient();
    const updated = unwrapGraphql(
      await client.models.UserProfile.update({
        id: userId,
        name: cleanName,
        city: updates.city?.trim() || '',
        interests: updates.interests?.trim() || '',
      }),
      'Could not update profile.'
    );
    return updated;
  }

  const db = loadDb();
  const index = db.users.findIndex((u) => u.id === userId);
  if (index === -1) {
    throw new Error('User account not found.');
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
  if (isAwsBackendEnabled) return [];
  const db = loadDb();
  return db.users.map(sanitizeUser);
}
