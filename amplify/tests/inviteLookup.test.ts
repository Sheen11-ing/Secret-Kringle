import assert from 'node:assert/strict';
import { docClient } from '../functions/shared/db.ts';
import { normalizeInviteCode } from '../functions/shared/matching.ts';
import { handler as manageGroupHandler } from '../functions/manage-group/handler.ts';

async function runInviteLookupTests() {
  // 1. Invite code normalization handles spaces and lowercase consistently
  assert.equal(normalizeInviteCode('  jass 3653  '), 'JASS3653');
  assert.equal(normalizeInviteCode('wint1234'), 'WINT1234');
  console.log('PASS: normalizeInviteCode strips whitespace and uppercases cleanly');

  const prevGroupTable = process.env.GROUP_TABLE_NAME;
  const prevProfileTable = process.env.PROFILE_TABLE_NAME;
  const prevDrawTable = process.env.DRAW_TABLE_NAME;
  const origSend = docClient.send.bind(docClient);

  const mockGroupTableName = 'SecretKringle-Group-ProdTable';
  const mockProfileTableName = 'SecretKringle-UserProfile-ProdTable';
  const mockDrawTableName = 'SecretKringle-SecretSantaDraws-ProdTable';

  const groupRows = new Map<string, Record<string, unknown>>();
  const profileRows = new Map<string, Record<string, unknown>>([
    ['user-org', { id: 'user-org', name: 'Ashish', email: 'a@example.com', city: 'Sydney', interests: 'Tech', avatarColor: '#720d24' }],
    ['user-joiner', { id: 'user-joiner', name: 'Shivanshi', email: 's@example.com', city: 'Sydney', interests: 'Books', avatarColor: '#d6b477' }],
  ]);

  process.env.GROUP_TABLE_NAME = mockGroupTableName;
  process.env.PROFILE_TABLE_NAME = mockProfileTableName;
  process.env.DRAW_TABLE_NAME = mockDrawTableName;

  const commandTableAudit: Array<{ cmd: string; table?: string; consistentRead?: boolean }> = [];

  (docClient as { send: (cmd: unknown) => Promise<unknown> }).send = async (cmd: unknown) => {
    const c = cmd as {
      constructor?: { name?: string };
      input?: Record<string, unknown>;
    };
    const name = c.constructor?.name || 'UnknownCommand';
    const input = c.input || {};

    if (name === 'PutCommand') {
      const table = String(input.TableName);
      commandTableAudit.push({ cmd: name, table });
      assert.equal(table, mockGroupTableName);
      const item = input.Item as Record<string, unknown>;
      groupRows.set(String(item.id), item);
      return {};
    }

    if (name === 'ScanCommand') {
      const table = String(input.TableName);
      commandTableAudit.push({
        cmd: name,
        table,
        consistentRead: Boolean(input.ConsistentRead),
      });
      assert.equal(table, mockGroupTableName);
      assert.equal(input.ConsistentRead, true);
      const code = (input.ExpressionAttributeValues as Record<string, unknown>)[':code'];
      const matches = Array.from(groupRows.values()).filter((g) => g.inviteCode === code);
      return { Items: matches, ScannedCount: groupRows.size };
    }

    if (name === 'UpdateCommand') {
      const table = String(input.TableName);
      commandTableAudit.push({ cmd: name, table });
      assert.equal(table, mockGroupTableName);
      const key = input.Key as { id: string };
      const existing = groupRows.get(key.id);
      assert.ok(existing);
      const values = input.ExpressionAttributeValues as Record<string, unknown>;
      existing.participantIds = values[':p'];
      existing.updatedAt = values[':u'];
      return {};
    }

    if (name === 'BatchGetCommand') {
      const reqItems = input.RequestItems as Record<string, { Keys: Array<Record<string, string>> }>;
      const responses: Record<string, Array<Record<string, unknown>>> = {};
      for (const [tbl, spec] of Object.entries(reqItems)) {
        if (tbl === mockProfileTableName) {
          responses[tbl] = spec.Keys.map((k) => profileRows.get(k.id)).filter(Boolean) as Array<
            Record<string, unknown>
          >;
        } else if (tbl === mockDrawTableName) {
          responses[tbl] = [];
        }
      }
      return { Responses: responses, UnprocessedKeys: {} };
    }

    throw new Error(`Unexpected command in test: ${name}`);
  };

  try {
    // 2. Organizer creates group in GROUP_TABLE_NAME
    const created = await manageGroupHandler(
      {
        arguments: {
          action: 'createGroup',
          name: 'Jass Birthday Crew',
          budget: 30,
          exchangeDate: '2026-12-25',
          description: 'Festive surprise!',
        },
        identity: { sub: 'user-org' },
      },
      {} as never,
      () => {}
    );
    assert.ok(created && created.id);
    assert.match(created.inviteCode, /^JASS\d{4}$/);

    // 3. Second user looks up the group using lowercase/spaced invite code -> reads SAME Group table
    const spacedLowerCode = `  ${created.inviteCode.toLowerCase().slice(0, 4)} ${created.inviteCode.slice(4)} `;
    const preview = await manageGroupHandler(
      {
        arguments: {
          action: 'lookupByCode',
          inviteCode: spacedLowerCode,
        },
        identity: { sub: 'user-joiner' },
      },
      {} as never,
      () => {}
    );
    assert.ok(preview);
    assert.equal(preview.id, created.id);
    assert.equal(preview.isMember, false);
    assert.equal(preview.participantCount, 1);
    assert.deepEqual(preview.participantIds, []);
    assert.equal(preview.organizer?.name, 'Ashish');

    // 4. Second user joins group using normalized code -> updates SAME Group table
    const joined = await manageGroupHandler(
      {
        arguments: {
          action: 'joinGroup',
          inviteCode: spacedLowerCode,
        },
        identity: { sub: 'user-joiner' },
      },
      {} as never,
      () => {}
    );
    assert.ok(joined);
    assert.equal(joined.isMember, true);
    assert.equal(joined.participantCount, 2);
    assert.deepEqual(joined.participantIds, ['user-org', 'user-joiner']);

    // 5. Invalid invite code throws clear error
    await assert.rejects(
      async () => {
        await manageGroupHandler(
          {
            arguments: { action: 'lookupByCode', inviteCode: 'NOPE9999' },
            identity: { sub: 'user-joiner' },
          },
          {} as never,
          () => {}
        );
      },
      /No group found matching invite code "NOPE9999"/
    );

    assert.ok(commandTableAudit.every((entry) => entry.table === mockGroupTableName));
    console.log('PASS: createGroup, lookupByCode, and joinGroup all read/write the exact same GROUP_TABLE_NAME with ConsistentRead');
    console.log('\nALL INVITE LOOKUP TESTS PASSED');
  } finally {
    (docClient as { send: typeof origSend }).send = origSend;
    if (prevGroupTable === undefined) delete process.env.GROUP_TABLE_NAME;
    else process.env.GROUP_TABLE_NAME = prevGroupTable;

    if (prevProfileTable === undefined) delete process.env.PROFILE_TABLE_NAME;
    else process.env.PROFILE_TABLE_NAME = prevProfileTable;

    if (prevDrawTable === undefined) delete process.env.DRAW_TABLE_NAME;
    else process.env.DRAW_TABLE_NAME = prevDrawTable;
  }
}

runInviteLookupTests();
