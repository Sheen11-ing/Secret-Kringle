import { getDataClient, isAwsBackendEnabled, unwrapGraphql } from './amplifyClient';
import { loadDb, saveDb } from './storage';

function isExcluded(giverId, receiverId, exclusions) {
  if (giverId === receiverId) return true;
  return exclusions.some(
    (ex) =>
      (ex.personA === giverId && ex.personB === receiverId) ||
      (ex.personA === receiverId && ex.personB === giverId)
  );
}

function validateExclusions(participantIds, exclusions) {
  if (!Array.isArray(exclusions)) {
    throw new Error('Invalid exclusion rules.');
  }

  const participants = new Set(participantIds);
  const seen = new Set();

  for (const exclusion of exclusions) {
    const { personA, personB } = exclusion || {};

    if (
      typeof personA !== 'string' ||
      typeof personB !== 'string' ||
      !participants.has(personA) ||
      !participants.has(personB)
    ) {
      throw new Error('Exclusion rules must reference participants in this group.');
    }

    if (personA === personB) {
      throw new Error('A participant cannot be excluded against themselves.');
    }

    const key = [personA, personB].sort().join('|');

    if (seen.has(key)) {
      throw new Error('Duplicate exclusion rules are not allowed.');
    }

    seen.add(key);
  }
}
function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function findValidMatching(participantIds, exclusions) {
  const candidatesByGiver = {};
  for (const giver of participantIds) {
    const allowed = participantIds.filter((rec) => !isExcluded(giver, rec, exclusions));
    if (allowed.length === 0) {
      return null;
    }
    candidatesByGiver[giver] = shuffleArray(allowed);
  }

  const orderedGivers = [...participantIds].sort(
    (a, b) => candidatesByGiver[a].length - candidatesByGiver[b].length
  );

  const usedReceivers = new Set();
  const assignment = {};

  function backtrack(index) {
    if (index === orderedGivers.length) {
      return true;
    }
    const giver = orderedGivers[index];
    for (const receiver of candidatesByGiver[giver]) {
      if (!usedReceivers.has(receiver)) {
        usedReceivers.add(receiver);
        assignment[giver] = receiver;
        if (backtrack(index + 1)) {
          return true;
        }
        usedReceivers.delete(receiver);
        delete assignment[giver];
      }
    }
    return false;
  }

  return backtrack(0) ? assignment : null;
}

export async function generateDraw(groupId, organizerId) {
  if (isAwsBackendEnabled) {
    const client = getDataClient();
    return unwrapGraphql(
      await client.mutations.generateDraw({ groupId }),
      'Could not generate Secret Santa draw.'
    );
  }

  const db = loadDb();
  const group = db.groups.find((g) => g.id === groupId);
  if (!group) {
    throw new Error('Group not found.');
  }
  if (group.organizerId !== organizerId) {
    throw new Error('Only the group organizer can run the Secret Santa draw.');
  }
  if (group.participantIds.length < 3) {
    throw new Error('You need at least 3 participants to run a Secret Santa draw.');
  }

  const existingDraw = db.draws[groupId];
  if (existingDraw && existingDraw.revealedUserIds?.length > 0) {
    throw new Error(
      'Some participants have already revealed their match. Use the controlled dropout reassignment instead of silently redrawing everyone.'
    );
  }

  validateExclusions(group.participantIds, group.exclusions || []);

  const matching = findValidMatching(group.participantIds, group.exclusions || []);
  if (!matching) {
    throw new Error(
      'No valid Secret Santa draw is possible with the current exclusion rules. Try removing one or more exclusions or adding another participant.'
    );
  }

  const generatedAt = new Date().toISOString();
  db.draws[groupId] = {
    generatedAt,
    revealedUserIds: [],
    assignments: matching,
  };
  group.drawStatus = 'completed';
  saveDb(db);

  return {
    drawStatus: group.drawStatus,
    generatedAt,
    participantCount: group.participantIds.length,
  };
}

export async function getMyAssignment(groupId, currentUserId) {
  if (!currentUserId) {
    throw new Error('Authentication required to view your Secret Santa match.');
  }

  if (isAwsBackendEnabled) {
    const client = getDataClient();
    return unwrapGraphql(
      await client.queries.getMyAssignment({ groupId }),
      'Could not retrieve your Secret Santa assignment.'
    );
  }

  const db = loadDb();
  const group = db.groups.find((g) => g.id === groupId);
  if (!group) {
    throw new Error('Group not found.');
  }
  if (!group.participantIds.includes(currentUserId)) {
    throw new Error('Access denied: you are not a participant in this group.');
  }

  const draw = db.draws[groupId];
  if (!draw || group.drawStatus !== 'completed') {
    return null;
  }

  const recipientId = draw.assignments[currentUserId];
  if (!recipientId) {
    return null;
  }

  if (!draw.revealedUserIds.includes(currentUserId)) {
    draw.revealedUserIds.push(currentUserId);
    saveDb(db);
  }

  const recipient = db.users.find((u) => u.id === recipientId);
  if (!recipient) {
    throw new Error('Assigned recipient record could not be found.');
  }

  const { password: _password, ...safeRecipient } = recipient;
  return {
    groupId,
    generatedAt: draw.generatedAt,
    recipient: safeRecipient,
  };
}

export async function handleDropoutReassignment(groupId, organizerId, droppedUserId) {
  if (isAwsBackendEnabled) {
    const client = getDataClient();
    return unwrapGraphql(
      await client.mutations.handleDropoutReassignment({ groupId, droppedUserId }),
      'Could not reassign dropped participant.'
    );
  }

  const db = loadDb();
  const group = db.groups.find((g) => g.id === groupId);
  if (!group) throw new Error('Group not found.');
  if (group.organizerId !== organizerId) {
    throw new Error('Only the group organizer can manage dropout reassignment.');
  }
  if (droppedUserId === organizerId) {
    throw new Error('The group organizer cannot drop themselves out here.');
  }

  const draw = db.draws[groupId];
  if (!draw) {
    throw new Error('No active draw found for this group.');
  }

  if (group.participantIds.length <= 3) {
    throw new Error('Removing a participant leaves fewer than 3 people; a fresh group draw is required.');
  }

  validateExclusions(group.participantIds, group.exclusions || []);

  const nextReceiver = draw.assignments[droppedUserId];
  const prevGiver = Object.keys(draw.assignments).find(
    (giverId) => draw.assignments[giverId] === droppedUserId
  );

  if (!prevGiver || !nextReceiver) {
    throw new Error('That participant does not have an active assignment in this draw.');
  }
  if (isExcluded(prevGiver, nextReceiver, group.exclusions || [])) {
    throw new Error(
      'Direct splice conflicts with an exclusion rule (or leaves a 2-person loop). Adjust exclusions or start a coordinated redraw.'
    );
  }

  const updatedAssignments = { ...draw.assignments };
  delete updatedAssignments[droppedUserId];
  updatedAssignments[prevGiver] = nextReceiver;

  draw.assignments = updatedAssignments;
  draw.revealedUserIds = draw.revealedUserIds.filter((id) => id !== droppedUserId && id !== prevGiver);
  group.participantIds = group.participantIds.filter((id) => id !== droppedUserId);
  saveDb(db);

  return {
    removedUserId: droppedUserId,
    reassignedGiverCount: 1,
  };
}
