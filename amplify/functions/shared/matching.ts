export interface ExclusionRule {
  id: string;
  personA: string;
  personB: string;
}

export type AssignmentMap = Record<string, string>;

export interface DropoutSpliceInput {
  participantIds: string[];
  exclusions: ExclusionRule[];
  assignments: AssignmentMap;
  revealedUserIds: string[];
  droppedUserId: string;
  organizerId: string;
}

export interface DropoutSpliceResult {
  updatedAssignments: AssignmentMap;
  updatedRevealedUserIds: string[];
  updatedParticipantIds: string[];
  prevGiver: string;
  nextReceiver: string;
  removedUserId: string;
  reassignedGiverCount: number;
}

/**
 * Checks whether giverId is forbidden from being assigned to receiverId.
 * Always forbids self-assignment and treats exclusions symmetrically.
 */
export function isExcluded(
  giverId: string,
  receiverId: string,
  exclusions: ExclusionRule[] = []
): boolean {
  if (giverId === receiverId) return true;
  return exclusions.some(
    (ex) =>
      (ex.personA === giverId && ex.personB === receiverId) ||
      (ex.personA === receiverId && ex.personB === giverId)
  );
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Finds a valid 1-to-1 Secret Santa assignment using backtracking with
 * most-constrained-first ordering.
 * Guarantees:
 *  - No self-assignments
 *  - Every participant gives exactly one gift and receives exactly one gift
 *  - All symmetric exclusion pairs are respected
 * Returns null if constraints make a valid draw impossible.
 */
export function findValidMatching(
  participantIds: string[],
  exclusions: ExclusionRule[] = [],
  rng: () => number = Math.random
): AssignmentMap | null {
  const uniqueIds = Array.from(new Set(participantIds));
  if (uniqueIds.length < 3) return null;

  const shuffle = <T,>(items: T[]): T[] => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  // Suppress unused helper lint while keeping clean deterministic RNG injection
  void shuffleArray;

  const candidatesByGiver: Record<string, string[]> = {};
  for (const giver of uniqueIds) {
    const allowed = uniqueIds.filter((rec) => !isExcluded(giver, rec, exclusions));
    if (allowed.length === 0) {
      return null;
    }
    candidatesByGiver[giver] = shuffle(allowed);
  }

  const orderedGivers = [...uniqueIds].sort(
    (a, b) => candidatesByGiver[a].length - candidatesByGiver[b].length
  );

  const usedReceivers = new Set<string>();
  const assignment: AssignmentMap = {};

  function backtrack(index: number): boolean {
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

/**
 * Controlled reassignment when a participant drops out AFTER reveals have started.
 * Preserves unaffected matches by splicing the cycle:
 *   prevGiver -> droppedUser -> nextReceiver   becomes   prevGiver -> nextReceiver.
 */
export function spliceDropoutAssignment(input: DropoutSpliceInput): DropoutSpliceResult {
  const {
    participantIds,
    exclusions,
    assignments,
    revealedUserIds,
    droppedUserId,
    organizerId,
  } = input;

  if (droppedUserId === organizerId) {
    throw new Error('The group organizer cannot drop themselves out here.');
  }
  if (participantIds.length <= 3) {
    throw new Error(
      'Removing a participant leaves fewer than 3 people; a fresh group draw is required.'
    );
  }

  const nextReceiver = assignments[droppedUserId];
  const prevGiver = Object.keys(assignments).find(
    (giverId) => assignments[giverId] === droppedUserId
  );

  if (!prevGiver || !nextReceiver) {
    throw new Error('That participant does not have an active assignment in this draw.');
  }
  if (isExcluded(prevGiver, nextReceiver, exclusions)) {
    throw new Error(
      'Direct splice conflicts with an exclusion rule (or leaves a self-assignment). Adjust exclusions or start a coordinated redraw.'
    );
  }

  const updatedAssignments: AssignmentMap = { ...assignments };
  delete updatedAssignments[droppedUserId];
  updatedAssignments[prevGiver] = nextReceiver;

  const updatedRevealedUserIds = revealedUserIds.filter(
    (id) => id !== droppedUserId && id !== prevGiver
  );
  const updatedParticipantIds = participantIds.filter((id) => id !== droppedUserId);

  return {
    updatedAssignments,
    updatedRevealedUserIds,
    updatedParticipantIds,
    prevGiver,
    nextReceiver,
    removedUserId: droppedUserId,
    reassignedGiverCount: 1,
  };
}

/**
 * Validates that an assignment map is a complete derangement respecting exclusions.
 */
export function validateMatching(
  participantIds: string[],
  exclusions: ExclusionRule[],
  assignments: AssignmentMap
): boolean {
  const giverSet = Object.keys(assignments);
  const receiverSet = new Set(Object.values(assignments));
  if (giverSet.length !== participantIds.length) return false;
  if (receiverSet.size !== participantIds.length) return false;

  for (const giver of participantIds) {
    const receiver = assignments[giver];
    if (!receiver || !participantIds.includes(receiver)) return false;
    if (isExcluded(giver, receiver, exclusions)) return false;
  }
  return true;
}

/**
 * Normalizes user-entered or pasted invite codes uniformly across create, lookup, and join.
 */
export function normalizeInviteCode(inviteCode: string): string {
  return String(inviteCode ?? '')
    .replace(/\s+/g, '')
    .toUpperCase();
}

/**
 * Generates an invite code matching src/services/groupService.js format (e.g. WINTER4821).
 */
export function generateInviteCode(groupName: string): string {
  const prefix =
    groupName
      .replace(/[^a-zA-Z]/g, '')
      .toUpperCase()
      .slice(0, 4) || 'XMAS';
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${suffix}`;
}
