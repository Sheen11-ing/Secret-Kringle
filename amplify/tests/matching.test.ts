import assert from 'node:assert/strict';
import {
  findValidMatching,
  generateInviteCode,
  spliceDropoutAssignment,
  validateMatching,
} from '../functions/shared/matching.ts';
import { generateFallbackGiftSuggestions } from '../functions/shared/giftCatalog.ts';

function runTests() {
  // 1. Valid 5-person draw with symmetric exclusion
  const participants = ['u-alex', 'u-maya', 'u-sam', 'u-leo', 'u-chloe'];
  const exclusions = [{ id: 'ex-1', personA: 'u-alex', personB: 'u-maya' }];
  for (let i = 0; i < 20; i += 1) {
    const match = findValidMatching(participants, exclusions);
    assert.ok(match, 'Expected a valid matching for 5 participants with 1 exclusion');
    if (!match) throw new Error('Unreachable');
    assert.equal(validateMatching(participants, exclusions, match), true);
  }
  console.log('PASS: 20 randomized 5-person draws satisfy derangement & exclusion rules');

  // 2. Impossible constraints return null
  const tiny = ['a', 'b', 'c'];
  const impossibleExclusions = [
    { id: 'e1', personA: 'a', personB: 'b' },
    { id: 'e2', personA: 'a', personB: 'c' },
  ];
  assert.equal(findValidMatching(tiny, impossibleExclusions), null);
  console.log('PASS: impossible exclusions cleanly return null');

  // 3. Fewer than 3 participants rejected
  assert.equal(findValidMatching(['a', 'b'], []), null);
  console.log('PASS: fewer than 3 participants return null');

  // 4. Controlled dropout splice preserves unaffected matches
  const spliceResult = spliceDropoutAssignment({
    participantIds: ['u-alex', 'u-maya', 'u-sam', 'u-leo'],
    exclusions: [],
    assignments: {
      'u-alex': 'u-sam',
      'u-sam': 'u-leo',
      'u-leo': 'u-maya',
      'u-maya': 'u-alex',
    },
    revealedUserIds: ['u-alex', 'u-sam', 'u-leo'],
    droppedUserId: 'u-sam',
    organizerId: 'u-alex',
  });
  assert.equal(spliceResult.updatedAssignments['u-alex'], 'u-leo');
  assert.equal(spliceResult.updatedAssignments['u-leo'], 'u-maya');
  assert.equal(spliceResult.updatedAssignments['u-maya'], 'u-alex');
  assert.equal(spliceResult.updatedAssignments['u-sam'], undefined);
  assert.deepEqual(spliceResult.updatedParticipantIds, ['u-alex', 'u-maya', 'u-leo']);
  assert.deepEqual(spliceResult.updatedRevealedUserIds, ['u-leo']);
  console.log('PASS: dropout splice preserves all unaffected assignments');

  // 5. Dropout splice blocks exclusion conflicts & organizer self-drop
  assert.throws(
    () =>
      spliceDropoutAssignment({
        participantIds: ['u-alex', 'u-maya', 'u-sam', 'u-leo'],
        exclusions: [{ id: 'ex-conflict', personA: 'u-alex', personB: 'u-leo' }],
        assignments: {
          'u-alex': 'u-sam',
          'u-sam': 'u-leo',
          'u-leo': 'u-maya',
          'u-maya': 'u-alex',
        },
        revealedUserIds: ['u-alex'],
        droppedUserId: 'u-sam',
        organizerId: 'u-alex',
      }),
    /exclusion rule/i
  );
  assert.throws(
    () =>
      spliceDropoutAssignment({
        participantIds: ['u-alex', 'u-maya', 'u-sam', 'u-leo'],
        exclusions: [],
        assignments: {
          'u-alex': 'u-sam',
          'u-sam': 'u-leo',
          'u-leo': 'u-maya',
          'u-maya': 'u-alex',
        },
        revealedUserIds: [],
        droppedUserId: 'u-alex',
        organizerId: 'u-alex',
      }),
    /organizer/i
  );
  console.log('PASS: dropout guards enforce exclusion and organizer checks');

  // 6. Invite code format
  const code = generateInviteCode('Winter Crew');
  assert.match(code, /^WINT\d{4}$/);
  console.log('PASS: invite code matches frontend format:', code);

  // 7. Gift Assistant fallback respects budget and flags isMock honestly
  const gifts = generateFallbackGiftSuggestions({
    interests: 'specialty coffee and board games',
    budget: 25,
    wishlistSummary: 'Loves ceramic mugs',
  });
  assert.equal(gifts.isMock, true);
  assert.equal(gifts.recommendations.length, 4);
  for (const rec of gifts.recommendations) {
    assert.ok(rec.estimatedPrice <= 25, `Price ${rec.estimatedPrice} exceeded budget 25`);
  }
  console.log('PASS: gift assistant fallback returns 4 under-budget recommendations marked isMock=true');

  console.log('\nALL BACKEND UNIT TESTS PASSED');
}

runTests();
