import { getDataClient, isAwsBackendEnabled, unwrapGraphql } from './amplifyClient';
import { loadDb, saveDb } from './storage';

function generateInviteCode(groupName) {
  const prefix =
    groupName
      .replace(/[^a-zA-Z]/g, '')
      .toUpperCase()
      .slice(0, 4) || 'XMAS';
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${suffix}`;
}

function hydrateMockGroup(group, db) {
  if (!group) return null;
  const participants = group.participantIds
    .map((pid) => db.users.find((u) => u.id === pid))
    .filter(Boolean)
    .map(({ password: _p, ...safe }) => safe);

  const organizer = participants.find((p) => p.id === group.organizerId) || null;
  const drawRecord = db.draws[group.id];

  return {
    ...group,
    participants,
    organizer,
    hasRevealedAssignments: Boolean(drawRecord?.revealedUserIds?.length),
  };
}

async function hydrateAwsGroup(group, profilesById = null) {
  if (!group) return null;
  let profileMap = profilesById;
  if (!profileMap) {
    const client = getDataClient();
    const profiles = unwrapGraphql(
      await client.models.UserProfile.list(),
      'Could not load participant profiles.'
    );
    profileMap = new Map((profiles || []).map((p) => [p.id, p]));
  }

  const participants = (group.participantIds || []).map(
    (pid) =>
      profileMap.get(pid) || {
        id: pid,
        name: pid === group.organizerId ? 'Group Organizer' : 'Participant',
        email: '',
        city: '',
        interests: '',
        avatarColor: '#1b4332',
      }
  );
  const organizer = participants.find((p) => p.id === group.organizerId) || null;

  return {
    ...group,
    exclusions: group.exclusions || [],
    participants,
    organizer,
    hasRevealedAssignments: false,
  };
}

export async function createGroup({
  name,
  budget,
  exchangeDate,
  description = '',
  organizerId,
}) {
  const cleanName = name.trim();
  const numericBudget = Number(budget);

  if (!cleanName || cleanName.length < 3) {
    throw new Error('Group name must be at least 3 characters long.');
  }
  if (!numericBudget || numericBudget <= 0) {
    throw new Error('Please enter a valid positive gift budget.');
  }
  if (!exchangeDate) {
    throw new Error('Please choose an exchange date.');
  }
  if (!organizerId) {
    throw new Error('You must be signed in to create a group.');
  }

  if (isAwsBackendEnabled) {
    const client = getDataClient();
    const created = unwrapGraphql(
      await client.mutations.manageGroup({
        action: 'createGroup',
        name: cleanName,
        budget: numericBudget,
        exchangeDate,
        description: description.trim(),
      }),
      'Unable to create group.'
    );
    return hydrateAwsGroup(created);
  }

  const db = loadDb();
  const newGroup = {
    id: `grp-${Date.now()}`,
    name: cleanName,
    inviteCode: generateInviteCode(cleanName),
    budget: numericBudget,
    exchangeDate,
    description: description.trim(),
    organizerId,
    participantIds: [organizerId],
    exclusions: [],
    drawStatus: 'pending',
    createdAt: new Date().toISOString(),
  };

  db.groups.unshift(newGroup);
  saveDb(db);
  return hydrateMockGroup(newGroup, db);
}

export async function lookupGroupByCode(inviteCode) {
  const cleanCode = inviteCode.trim().toUpperCase();
  if (!cleanCode) {
    throw new Error('Please enter an invitation code.');
  }

  if (isAwsBackendEnabled) {
    const client = getDataClient();
    const found = unwrapGraphql(
      await client.mutations.manageGroup({
        action: 'lookupByCode',
        inviteCode: cleanCode,
      }),
      `No group found matching invite code "${cleanCode}".`
    );
    return hydrateAwsGroup(found);
  }

  const db = loadDb();
  const group = db.groups.find((g) => g.inviteCode.toUpperCase() === cleanCode);
  if (!group) {
    throw new Error(`No group found matching invite code "${cleanCode}".`);
  }

  return hydrateMockGroup(group, db);
}

export async function joinGroup({ inviteCode, userId }) {
  if (!userId) {
    throw new Error('Please log in before joining a group.');
  }

  const cleanCode = inviteCode.trim().toUpperCase();
  if (isAwsBackendEnabled) {
    const client = getDataClient();
    const joined = unwrapGraphql(
      await client.mutations.manageGroup({
        action: 'joinGroup',
        inviteCode: cleanCode,
      }),
      `Invalid invitation code "${cleanCode}".`
    );
    return hydrateAwsGroup(joined);
  }

  const db = loadDb();
  const group = db.groups.find((g) => g.inviteCode.toUpperCase() === cleanCode);

  if (!group) {
    throw new Error(`Invalid invitation code "${cleanCode}".`);
  }

  if (!group.participantIds.includes(userId)) {
    if (group.drawStatus === 'completed') {
      throw new Error(
        'This group has already completed its Secret Santa draw. Ask the organizer before joining late.'
      );
    }
    group.participantIds.push(userId);
    saveDb(db);
  }

  return hydrateMockGroup(group, db);
}

export async function getMyGroups(userId) {
  if (!userId) return [];

  if (isAwsBackendEnabled) {
    const client = getDataClient();
    const [groups, profiles] = await Promise.all([
      client.models.Group.list().then((r) => unwrapGraphql(r, 'Could not load groups.')),
      client.models.UserProfile.list().then((r) => unwrapGraphql(r, 'Could not load profiles.')),
    ]);
    const profileMap = new Map((profiles || []).map((p) => [p.id, p]));
    const myGroups = (groups || [])
      .filter((g) => (g.participantIds || []).includes(userId))
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

    return Promise.all(myGroups.map((g) => hydrateAwsGroup(g, profileMap)));
  }

  const db = loadDb();
  return db.groups
    .filter((g) => g.participantIds.includes(userId))
    .map((g) => hydrateMockGroup(g, db));
}

export async function getGroupDetails(groupId, currentUserId) {
  if (isAwsBackendEnabled) {
    const client = getDataClient();
    const group = unwrapGraphql(
      await client.models.Group.get({ id: groupId }),
      'Christmas group not found.'
    );
    if (!group) {
      throw new Error('Christmas group not found.');
    }
    if (currentUserId && !(group.participantIds || []).includes(currentUserId)) {
      throw new Error('You are not a member of this Christmas group.');
    }
    return hydrateAwsGroup(group);
  }

  const db = loadDb();
  const group = db.groups.find((g) => g.id === groupId);
  if (!group) {
    throw new Error('Christmas group not found.');
  }
  if (currentUserId && !group.participantIds.includes(currentUserId)) {
    throw new Error('You are not a member of this Christmas group.');
  }
  return hydrateMockGroup(group, db);
}

export async function updateGroupSettings(groupId, organizerId, updates) {
  const numericBudget = Number(updates.budget);
  if (!updates.name?.trim()) throw new Error('Group name cannot be empty.');
  if (!numericBudget || numericBudget <= 0) throw new Error('Budget must be greater than zero.');
  if (!updates.exchangeDate) throw new Error('Exchange date is required.');

  if (isAwsBackendEnabled) {
    const client = getDataClient();
    const updated = unwrapGraphql(
      await client.mutations.manageGroup({
        action: 'updateSettings',
        groupId,
        name: updates.name.trim(),
        budget: numericBudget,
        exchangeDate: updates.exchangeDate,
        description: updates.description?.trim() ?? '',
      }),
      'Could not update settings.'
    );
    return hydrateAwsGroup(updated);
  }

  const db = loadDb();
  const group = db.groups.find((g) => g.id === groupId);
  if (!group) throw new Error('Group not found.');
  if (group.organizerId !== organizerId) {
    throw new Error('Only the group organizer can update settings.');
  }

  group.name = updates.name.trim();
  group.budget = numericBudget;
  group.exchangeDate = updates.exchangeDate;
  group.description = updates.description?.trim() ?? group.description;

  saveDb(db);
  return hydrateMockGroup(group, db);
}

export async function addDemoParticipantToGroup(groupId, organizerId, userIdToAdd) {
  if (isAwsBackendEnabled) {
    throw new Error('Invite friends using your group code when running on live AWS.');
  }
  const db = loadDb();
  const group = db.groups.find((g) => g.id === groupId);
  if (!group) throw new Error('Group not found.');
  if (group.organizerId !== organizerId) {
    throw new Error('Only the group organizer can add participants.');
  }
  if (group.drawStatus === 'completed') {
    throw new Error('Reset or regenerate the draw before adding new participants.');
  }
  if (!group.participantIds.includes(userIdToAdd)) {
    group.participantIds.push(userIdToAdd);
    saveDb(db);
  }
  return hydrateMockGroup(group, db);
}

export async function addExclusionRule(groupId, organizerId, personA, personB) {
  if (!personA || !personB || personA === personB) {
    throw new Error('Please choose two different participants for an exclusion rule.');
  }

  if (isAwsBackendEnabled) {
    const client = getDataClient();
    const updated = unwrapGraphql(
      await client.mutations.manageGroup({
        action: 'addExclusion',
        groupId,
        personA,
        personB,
      }),
      'Could not add exclusion rule.'
    );
    return hydrateAwsGroup(updated);
  }

  const db = loadDb();
  const group = db.groups.find((g) => g.id === groupId);
  if (!group) throw new Error('Group not found.');
  if (group.organizerId !== organizerId) {
    throw new Error('Only the organizer can manage exclusion rules.');
  }

  const exists = group.exclusions.some(
    (ex) =>
      (ex.personA === personA && ex.personB === personB) ||
      (ex.personA === personB && ex.personB === personA)
  );
  if (exists) {
    throw new Error('That exclusion rule is already active.');
  }

  group.exclusions.push({
    id: `ex-${Date.now()}`,
    personA,
    personB,
  });

  saveDb(db);
  return hydrateMockGroup(group, db);
}

export async function removeExclusionRule(groupId, organizerId, exclusionId) {
  if (isAwsBackendEnabled) {
    const client = getDataClient();
    const updated = unwrapGraphql(
      await client.mutations.manageGroup({
        action: 'removeExclusion',
        groupId,
        exclusionId,
      }),
      'Could not remove exclusion rule.'
    );
    return hydrateAwsGroup(updated);
  }

  const db = loadDb();
  const group = db.groups.find((g) => g.id === groupId);
  if (!group) throw new Error('Group not found.');
  if (group.organizerId !== organizerId) {
    throw new Error('Only the organizer can modify exclusion rules.');
  }

  group.exclusions = group.exclusions.filter((ex) => ex.id !== exclusionId);
  saveDb(db);
  return hydrateMockGroup(group, db);
}
