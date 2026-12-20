import { getDataClient, isAwsBackendEnabled, unwrapGraphql } from './amplifyClient';
import { loadDb, saveDb } from './storage';

function normalizeInviteCode(inviteCode) {
  return String(inviteCode || '')
    .replace(/\s+/g, '')
    .toUpperCase();
}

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
    participantCount: participants.length,
    isMember: true,
    hasRevealedAssignments: Boolean(drawRecord?.revealedUserIds?.length),
  };
}

function normalizeAwsGroup(group) {
  if (!group) return null;
  const participants = group.participants || [];
  const participantIds = group.participantIds || [];
  const organizer =
    group.organizer || participants.find((p) => p.id === group.organizerId) || null;

  return {
    ...group,
    description: group.description || '',
    participantIds,
    exclusions: group.exclusions || [],
    participants,
    organizer,
    participantCount:
      typeof group.participantCount === 'number'
        ? group.participantCount
        : Math.max(participants.length, participantIds.length),
    isMember: Boolean(group.isMember),
    hasRevealedAssignments: Boolean(group.hasRevealedAssignments),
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
    if (!created?.id) {
      throw new Error('Backend did not return the created group record.');
    }
    return normalizeAwsGroup(created);
  }

  if (import.meta.env.PROD) {
    console.warn(
      '[SecretKringle] AWS Amplify backend is not configured in this production build (amplify_outputs.json missing); createGroup saved to local browser storage only.'
    );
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
  const cleanCode = normalizeInviteCode(inviteCode);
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
    if (!found?.id) {
      throw new Error(`No group found matching invite code "${cleanCode}".`);
    }
    return normalizeAwsGroup(found);
  }

  if (import.meta.env.PROD) {
    console.warn(
      '[SecretKringle] AWS Amplify backend is not configured in this production build (amplify_outputs.json missing); lookupGroupByCode is checking local browser storage only.'
    );
  }

  const db = loadDb();
  const group = db.groups.find((g) => normalizeInviteCode(g.inviteCode) === cleanCode);
  if (!group) {
    throw new Error(`No group found matching invite code "${cleanCode}".`);
  }

  return hydrateMockGroup(group, db);
}

export async function joinGroup({ inviteCode, userId }) {
  if (!userId) {
    throw new Error('Please log in before joining a group.');
  }

  const cleanCode = normalizeInviteCode(inviteCode);
  if (isAwsBackendEnabled) {
    const client = getDataClient();
    const joined = unwrapGraphql(
      await client.mutations.manageGroup({
        action: 'joinGroup',
        inviteCode: cleanCode,
      }),
      `Invalid invitation code "${cleanCode}".`
    );
    if (!joined?.id) {
      throw new Error(`Invalid invitation code "${cleanCode}".`);
    }
    return normalizeAwsGroup(joined);
  }

  const db = loadDb();
  const group = db.groups.find((g) => normalizeInviteCode(g.inviteCode) === cleanCode);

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
    const myGroups = unwrapGraphql(
      await client.queries.getMyGroups(),
      'Could not load groups.'
    );
    return (myGroups || []).map(normalizeAwsGroup);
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
      await client.queries.getGroupDetails({ groupId }),
      'Christmas group not found.'
    );
    if (!group) {
      throw new Error('Christmas group not found.');
    }
    return normalizeAwsGroup(group);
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
    return normalizeAwsGroup(updated);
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
    return normalizeAwsGroup(updated);
  }

  const db = loadDb();
  const group = db.groups.find((g) => g.id === groupId);
  if (!group) throw new Error('Group not found.');
  if (group.organizerId !== organizerId) {
    throw new Error('Only the organizer can manage exclusion rules.');
  }

  if (
    !Array.isArray(group.participantIds) ||
    !group.participantIds.includes(personA) ||
    !group.participantIds.includes(personB)
  ) {
    throw new Error('Exclusion rules must reference participants in this group.');
  }

  const draw = db.draws[groupId];
  if (draw?.revealedUserIds?.length > 0) {
    throw new Error('Exclusion rules cannot be changed after someone reveals their assignment.');
  }

  group.exclusions = group.exclusions || [];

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
    return normalizeAwsGroup(updated);
  }

  const db = loadDb();
  const group = db.groups.find((g) => g.id === groupId);
  if (!group) throw new Error('Group not found.');
  if (group.organizerId !== organizerId) {
    throw new Error('Only the organizer can modify exclusion rules.');
  }

  const draw = db.draws[groupId];
  if (draw?.revealedUserIds?.length > 0) {
    throw new Error('Exclusion rules cannot be changed after someone reveals their assignment.');
  }

  group.exclusions = group.exclusions || [];

  if (!group.exclusions.some((ex) => ex.id === exclusionId)) {
    throw new Error('Exclusion rule not found.');
  }

  group.exclusions = group.exclusions.filter((ex) => ex.id !== exclusionId);
  saveDb(db);
  return hydrateMockGroup(group, db);
}
