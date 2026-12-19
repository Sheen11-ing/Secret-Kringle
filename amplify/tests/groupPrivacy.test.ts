import assert from 'node:assert/strict';
import {
  buildInvitePreview,
  hydrateGroupForMember,
  toSafeProfile,
  type GroupRecord,
  type SafeUserProfile,
} from '../functions/shared/groupPrivacy.ts';

function runPrivacyTests() {
  const sampleGroup: GroupRecord = {
    id: 'grp-1',
    name: 'Winter Crew',
    inviteCode: 'WINT1234',
    budget: 35,
    exchangeDate: '2026-12-25',
    description: 'Cozy gifts only!',
    organizerId: 'u-org',
    participantIds: ['u-org', 'u-alice', 'u-bob'],
    exclusions: [{ id: 'ex-1', personA: 'u-alice', personB: 'u-bob' }],
    drawStatus: 'completed',
    createdAt: '2026-12-01T00:00:00.000Z',
  };

  const profiles = new Map<string, SafeUserProfile>([
    ['u-org', { id: 'u-org', name: 'Org User', email: 'org@example.com', city: 'NYC', interests: 'Tea', avatarColor: '#1b4332' }],
    ['u-alice', { id: 'u-alice', name: 'Alice', email: '', city: 'LA', interests: 'Books', avatarColor: '#2d6a4f' }],
    ['u-bob', { id: 'u-bob', name: 'Bob', email: '', city: 'SF', interests: 'Games', avatarColor: '#40916c' }],
  ]);

  // 1. Organizer sees exclusions & full participant list
  const orgView = hydrateGroupForMember(sampleGroup, 'u-org', profiles, true);
  assert.equal(orgView.isMember, true);
  assert.equal(orgView.participantCount, 3);
  assert.equal(orgView.participants.length, 3);
  assert.equal(orgView.exclusions.length, 1);
  assert.equal(orgView.hasRevealedAssignments, true);
  assert.equal(orgView.organizer?.name, 'Org User');

  // 2. Non-organizer member does NOT see exclusions
  const memberView = hydrateGroupForMember(sampleGroup, 'u-alice', profiles, true);
  assert.equal(memberView.isMember, true);
  assert.equal(memberView.participants.length, 3);
  assert.deepEqual(memberView.exclusions, []);
  assert.equal(memberView.hasRevealedAssignments, true);

  // 3. Invite-code preview for non-member leaks NO participant IDs, profiles, exclusions, emails, or reveal status
  const preview = buildInvitePreview(sampleGroup, profiles.get('u-org'));
  assert.equal(preview.isMember, false);
  assert.equal(preview.participantCount, 3);
  assert.deepEqual(preview.participantIds, []);
  assert.deepEqual(preview.participants, []);
  assert.deepEqual(preview.exclusions, []);
  assert.equal(preview.hasRevealedAssignments, false);
  assert.equal(preview.organizer?.name, 'Org User');
  assert.equal(preview.organizer?.email, '');
  assert.equal(preview.organizer?.city, '');
  assert.equal(preview.organizer?.interests, '');

  console.log('PASS: organizer sees exclusions, non-organizer does not, invite preview stays minimal');

  // 4. Email only returned to the profile owner themselves
  const rawAlice = { id: 'u-alice', name: 'Alice', email: 'alice@example.com', city: 'LA', interests: 'Books', avatarColor: '#2d6a4f' };
  assert.equal(toSafeProfile(rawAlice, 'u-alice').email, 'alice@example.com');
  assert.equal(toSafeProfile(rawAlice, 'u-bob').email, '');
  console.log('PASS: toSafeProfile only exposes email to profile owner');

  console.log('\nALL PRIVACY HYDRATION TESTS PASSED');
}

runPrivacyTests();
