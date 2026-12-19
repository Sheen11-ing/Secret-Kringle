import type { ExclusionRule } from './matching.ts';

export interface SafeUserProfile {
  id: string;
  name: string;
  email: string;
  city: string;
  interests: string;
  avatarColor: string;
}

export interface GroupRecord {
  id: string;
  name: string;
  inviteCode: string;
  budget: number;
  exchangeDate: string;
  description: string;
  organizerId: string;
  participantIds: string[];
  exclusions: ExclusionRule[];
  drawStatus: 'pending' | 'completed';
  createdAt: string;
  updatedAt?: string;
}

export interface HydratedGroupRecord extends GroupRecord {
  participants: SafeUserProfile[];
  organizer: SafeUserProfile | null;
  participantCount: number;
  isMember: boolean;
  hasRevealedAssignments: boolean;
}

export const DEFAULT_AVATAR_COLOR = '#1b4332';

function buildFallbackProfile(userId: string, isOrganizer: boolean): SafeUserProfile {
  return {
    id: userId,
    name: isOrganizer ? 'Group Organizer' : 'Participant',
    email: '',
    city: '',
    interests: '',
    avatarColor: DEFAULT_AVATAR_COLOR,
  };
}

/**
 * Normalizes a DynamoDB profile item for safe return to the frontend.
 * Only exposes email to the profile owner themselves.
 */
export function toSafeProfile(
  raw: Record<string, unknown>,
  callerId: string
): SafeUserProfile {
  const id = String(raw.id);
  return {
    id,
    name: String(raw.name || 'Participant'),
    email: id === callerId ? String(raw.email || '') : '',
    city: String(raw.city || ''),
    interests: String(raw.interests || ''),
    avatarColor: String(raw.avatarColor || DEFAULT_AVATAR_COLOR),
  };
}

/**
 * Builds a privacy-safe HydratedGroupRecord for a participant.
 * - Omits other participants' emails.
 * - Exposes exclusion rules only to the group organizer.
 */
export function hydrateGroupForMember(
  group: GroupRecord,
  callerId: string,
  profileMap: Map<string, SafeUserProfile>,
  hasRevealedAssignments: boolean
): HydratedGroupRecord {
  const participantIds = Array.isArray(group.participantIds) ? group.participantIds : [];
  const participants = participantIds.map(
    (pid) => profileMap.get(pid) ?? buildFallbackProfile(pid, pid === group.organizerId)
  );
  const organizer =
    participants.find((p) => p.id === group.organizerId) ??
    profileMap.get(group.organizerId) ??
    null;
  const isOrganizer = group.organizerId === callerId;

  return {
    id: group.id,
    name: group.name,
    inviteCode: group.inviteCode,
    budget: group.budget,
    exchangeDate: group.exchangeDate,
    description: group.description ?? '',
    organizerId: group.organizerId,
    participantIds,
    exclusions: isOrganizer ? (group.exclusions ?? []) : [],
    drawStatus: group.drawStatus ?? 'pending',
    createdAt: group.createdAt,
    participants,
    organizer,
    participantCount: participantIds.length,
    isMember: true,
    hasRevealedAssignments,
  };
}

/**
 * Builds a minimal invite-code preview for a signed-in non-member.
 * Never exposes participant IDs, participant profiles, exclusions, or reveal status.
 */
export function buildInvitePreview(
  group: GroupRecord,
  organizerProfile: SafeUserProfile | undefined
): HydratedGroupRecord {
  const participantIds = Array.isArray(group.participantIds) ? group.participantIds : [];
  const safeOrganizer: SafeUserProfile = {
    id: group.organizerId,
    name: organizerProfile?.name || 'Group Organizer',
    email: '',
    city: '',
    interests: '',
    avatarColor: organizerProfile?.avatarColor || DEFAULT_AVATAR_COLOR,
  };

  return {
    id: group.id,
    name: group.name,
    inviteCode: group.inviteCode,
    budget: group.budget,
    exchangeDate: group.exchangeDate,
    description: group.description ?? '',
    organizerId: group.organizerId,
    participantIds: [],
    exclusions: [],
    drawStatus: group.drawStatus ?? 'pending',
    createdAt: group.createdAt,
    participants: [],
    organizer: safeOrganizer,
    participantCount: participantIds.length,
    isMember: false,
    hasRevealedAssignments: false,
  };
}
