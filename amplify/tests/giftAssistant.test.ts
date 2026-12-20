import assert from 'node:assert/strict';
import { executeGiftAssistant } from '../functions/gift-assistant/handler.ts';

const VALID_IDENTITY = { sub: 'user-123' };
const SAMPLE_ARGS = {
  interests: 'Technology, gaming, coding, gadgets',
  preferences: 'Useful, creative Christmas gifts',
  budget: 30,
  category: 'Any',
};

async function runTests() {
  const prevEnable = process.env.ENABLE_BEDROCK;
  const prevModel = process.env.BEDROCK_MODEL_ID;
  const prevRegion = process.env.AWS_REGION;

  try {
    process.env.ENABLE_BEDROCK = 'true';
    process.env.BEDROCK_MODEL_ID = 'amazon.nova-micro-v1:0';
    process.env.AWS_REGION = 'ap-southeast-2';

    // 1. Valid Bedrock Converse response (including price clamping and markdown JSON fence)
    const validResponse = await executeGiftAssistant(
      { arguments: SAMPLE_ARGS, identity: VALID_IDENTITY },
      async (command) => {
        assert.equal(command.input.modelId, 'amazon.nova-micro-v1:0');
        return {
          output: {
            message: {
              content: [
                {
                  text: [
                    '```json',
                    JSON.stringify([
                      {
                        id: 'rec-1',
                        name: 'Programmable Macro Keypad',
                        category: 'Tech & Coding',
                        estimatedPrice: '$28',
                        description: 'Compact 4-key mechanical macro pad for IDE shortcuts.',
                        whyItMatches: 'Tailored to coding efficiency and desk gadgets.',
                      },
                      {
                        id: 'rec-2',
                        name: 'Retro Pixel Desk Clock',
                        category: 'Gaming',
                        estimatedPrice: 95, // Deliberately above $30 budget to test validation clamping
                        description: 'Programmable LED pixel display for desk timers.',
                        whyItMatches: 'Combines retro gaming style with useful desk utility.',
                      },
                      {
                        id: 'rec-3',
                        name: 'Braided Magnetic Cable Organizer Kit',
                        category: 'Gadgets',
                        estimatedPrice: 18,
                        description: 'Weighted silicone dock and magnetic ties for charging cords.',
                        whyItMatches: 'Keeps gaming and coding setups tidy under budget.',
                      },
                      {
                        id: 'rec-4',
                        name: 'Binary Code Ceramic Desk Mug',
                        category: 'Creative',
                        estimatedPrice: 16,
                        description: 'Matte ceramic mug with subtle developer humor.',
                        whyItMatches: 'Creative daily companion for late-night coding sessions.',
                      },
                    ]),
                    '```',
                  ].join('\n'),
                },
              ],
            },
          },
        };
      }
    );

    assert.equal(validResponse.isMock, false);
    assert.equal(validResponse.sourceLabel, 'Amazon Bedrock (amazon.nova-micro-v1:0)');
    assert.equal(validResponse.budget, 30);
    assert.equal(validResponse.recommendations.length, 4);
    for (const rec of validResponse.recommendations) {
      assert.ok(rec.id && rec.name && rec.category && rec.description && rec.whyItMatches);
      assert.ok(rec.estimatedPrice <= 30 && rec.estimatedPrice >= 1);
    }
    console.log('PASS: valid Bedrock Converse response parsed, validated, and price-clamped (isMock=false)');

    // 2. Malformed JSON falls back safely to curated recommendations (isMock=true)
    const malformed = await executeGiftAssistant(
      { arguments: SAMPLE_ARGS, identity: VALID_IDENTITY },
      async () => ({
        output: { message: { content: [{ text: 'Sorry! Here is broken JSON: [{bad' }] } },
      })
    );
    assert.equal(malformed.isMock, true);
    assert.match(malformed.sourceLabel, /Curated Gift Guide/i);
    assert.equal(malformed.recommendations.length, 4);
    console.log('PASS: malformed Bedrock response falls back safely (isMock=true)');

    // 3. Empty Bedrock response falls back safely (isMock=true)
    const empty = await executeGiftAssistant(
      { arguments: SAMPLE_ARGS, identity: VALID_IDENTITY },
      async () => ({
        output: { message: { content: [{ text: '   ' }] } },
      })
    );
    assert.equal(empty.isMock, true);
    assert.equal(empty.recommendations.length, 4);
    console.log('PASS: empty Bedrock response falls back safely (isMock=true)');

    // 4. AccessDeniedException falls back safely (isMock=true)
    const accessDenied = await executeGiftAssistant(
      { arguments: SAMPLE_ARGS, identity: VALID_IDENTITY },
      async () => {
        const err = new Error('User is not authorized to perform: bedrock:InvokeModel');
        err.name = 'AccessDeniedException';
        throw err;
      }
    );
    assert.equal(accessDenied.isMock, true);
    assert.equal(accessDenied.recommendations.length, 4);
    console.log('PASS: Bedrock AccessDeniedException falls back safely (isMock=true)');

    // 5. Model unavailable / ResourceNotFoundException falls back safely (isMock=true)
    const unavailable = await executeGiftAssistant(
      { arguments: SAMPLE_ARGS, identity: VALID_IDENTITY },
      async () => {
        const err = new Error('Could not resolve the foundation model');
        err.name = 'ResourceNotFoundException';
        throw err;
      }
    );
    assert.equal(unavailable.isMock, true);
    assert.equal(unavailable.recommendations.length, 4);
    console.log('PASS: Bedrock model unavailable falls back safely (isMock=true)');

    // 6. ENABLE_BEDROCK=false skips invocation and returns curated fallback (isMock=true)
    process.env.ENABLE_BEDROCK = 'false';
    let invokedWhenDisabled = false;
    const disabled = await executeGiftAssistant(
      { arguments: SAMPLE_ARGS, identity: VALID_IDENTITY },
      async () => {
        invokedWhenDisabled = true;
        return {};
      }
    );
    assert.equal(invokedWhenDisabled, false);
    assert.equal(disabled.isMock, true);
    assert.equal(disabled.recommendations.length, 4);
    console.log('PASS: ENABLE_BEDROCK=false skips Bedrock invocation and returns fallback');

    console.log('\nALL GIFT ASSISTANT BEDROCK TESTS PASSED');
  } finally {
    if (prevEnable === undefined) delete process.env.ENABLE_BEDROCK;
    else process.env.ENABLE_BEDROCK = prevEnable;

    if (prevModel === undefined) delete process.env.BEDROCK_MODEL_ID;
    else process.env.BEDROCK_MODEL_ID = prevModel;

    if (prevRegion === undefined) delete process.env.AWS_REGION;
    else process.env.AWS_REGION = prevRegion;
  }
}

runTests();
