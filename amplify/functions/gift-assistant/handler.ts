import { BedrockRuntimeClient, ConverseCommand } from '@aws-sdk/client-bedrock-runtime';
import type { Handler } from 'aws-lambda';
import { getCallerSub } from '../shared/db.ts';
import {
  generateFallbackGiftSuggestions,
  type GiftRecommendation,
  type GiftSuggestionInput,
  type GiftSuggestionsResponse,
} from '../shared/giftCatalog.ts';

interface GiftAssistantEvent {
  arguments: GiftSuggestionInput;
  identity?: unknown;
}

export type BedrockConverseExecutor = (command: ConverseCommand) => Promise<{
  output?: {
    message?: {
      content?: Array<{ text?: string }>;
    };
  };
}>;

let cachedClient: BedrockRuntimeClient | null = null;
let cachedRegion = '';

function getBedrockRegion(): string {
  return process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || 'ap-southeast-2';
}

function getDefaultExecutor(): BedrockConverseExecutor {
  const region = getBedrockRegion();
  if (!cachedClient || cachedRegion !== region) {
    cachedClient = new BedrockRuntimeClient({ region });
    cachedRegion = region;
  }
  const client = cachedClient;
  return (command) => client.send(command);
}

function parseValidatedBudget(rawBudget: unknown): number {
  const parsed = Number(rawBudget);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 30;
  }
  return Math.max(5, Math.round(parsed));
}

function parseEstimatedPrice(rawPrice: unknown, maxBudget: number): number {
  if (typeof rawPrice === 'number' && Number.isFinite(rawPrice) && rawPrice > 0) {
    return Math.min(maxBudget, Math.max(1, Math.round(rawPrice)));
  }
  if (typeof rawPrice === 'string') {
    const cleaned = rawPrice.replace(/[^0-9.]/g, '');
    const parsed = Number(cleaned);
    if (Number.isFinite(parsed) && parsed > 0) {
      return Math.min(maxBudget, Math.max(1, Math.round(parsed)));
    }
  }
  return Math.min(maxBudget, Math.max(5, Math.round(maxBudget * 0.75)));
}

/**
 * Extracts and validates 3-5 structured gift recommendations from Converse output.
 * Rejects empty/malformed output and enforces strict budget bounds.
 */
export function parseAndValidateBedrockRecommendations(
  rawText: string,
  numericBudget: number,
  fallbackCategory: string
): GiftRecommendation[] {
  const cleanedText = rawText
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();

  if (!cleanedText) {
    throw new Error('Model returned an empty response.');
  }

  const jsonMatch = cleanedText.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error('Model response did not include a valid JSON array.');
  }

  const parsed: unknown = JSON.parse(jsonMatch[0]);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('Model returned an empty recommendations array.');
  }

  const recommendations: GiftRecommendation[] = [];

  for (let idx = 0; idx < parsed.length && recommendations.length < 5; idx += 1) {
    const item = parsed[idx] as Record<string, unknown> | null;
    if (!item || typeof item !== 'object') continue;

    const name = String(item.name ?? item.title ?? '').trim();
    if (!name) continue;

    const category =
      String(item.category ?? '').trim() ||
      (fallbackCategory && fallbackCategory !== 'Any' ? fallbackCategory : 'Curated Pick');
    const description =
      String(item.description ?? '').trim() ||
      `Thoughtful holiday gift idea tailored within your $${numericBudget} budget.`;
    const whyItMatches =
      String(item.whyItMatches ?? item.reason ?? '').trim() ||
      'Aligned with the recipient’s shared interests and budget limit.';

    recommendations.push({
      id: String(item.id ?? '').trim() || `ai-rec-${recommendations.length + 1}`,
      name,
      category,
      estimatedPrice: parseEstimatedPrice(item.estimatedPrice ?? item.price, numericBudget),
      description,
      whyItMatches,
    });
  }

  if (recommendations.length < 3) {
    throw new Error(
      `Expected at least 3 valid recommendations from Bedrock, got ${recommendations.length}.`
    );
  }

  return recommendations;
}

function buildFallbackSafe(input: GiftSuggestionInput, sourceLabel: string): GiftSuggestionsResponse {
  const safeInput: GiftSuggestionInput = {
    ...input,
    category: input.category || 'Any',
  };
  return generateFallbackGiftSuggestions(safeInput, sourceLabel);
}

/**
 * Core Gift Assistant execution logic (injectable executor enables unit testing).
 */
export async function executeGiftAssistant(
  event: GiftAssistantEvent,
  executeConverse: BedrockConverseExecutor = getDefaultExecutor()
): Promise<GiftSuggestionsResponse> {
  getCallerSub(event.identity);
  const input = event.arguments ?? {};
  const numericBudget = parseValidatedBudget(input.budget);
  const bedrockEnabled =
    String(process.env.ENABLE_BEDROCK ?? '')
      .trim()
      .toLowerCase() === 'true';

  if (!bedrockEnabled) {
    return buildFallbackSafe(
      input,
      'Curated Gift Guide (Bedrock disabled — catalog recommendations)'
    );
  }

  const region = getBedrockRegion();
  const modelId = process.env.BEDROCK_MODEL_ID?.trim() || 'amazon.nova-micro-v1:0';
  const prompt = [
    `You are Santa's AI Gift Assistant. Recommend 4 thoughtful, specific Christmas gifts strictly costing $${numericBudget} USD or less.`,
    `Recipient interests: ${input.interests || 'Not specified'}`,
    `Hobbies / style: ${input.hobbies || 'Not specified'}`,
    `Additional preferences: ${input.preferences || 'Not specified'}`,
    `Wishlist summary: ${input.wishlistSummary || 'None provided'}`,
    `Preferred category: ${input.category || 'Any'}`,
    'Respond ONLY with a valid JSON array of 4 objects. Each object MUST include: id (string), name (string), category (string), estimatedPrice (integer or number <= budget), description (1-2 sentences), whyItMatches (1 sentence explaining the fit). Do not include markdown or extra commentary.',
  ].join('\n');

  try {
    const response = await executeConverse(
      new ConverseCommand({
        modelId,
        messages: [{ role: 'user', content: [{ text: prompt }] }],
        inferenceConfig: { maxTokens: 800, temperature: 0.6 },
      })
    );

    const blocks = response.output?.message?.content ?? [];
    const rawText = blocks
      .map((block) => (typeof block?.text === 'string' ? block.text : ''))
      .join('\n')
      .trim();

    const recommendations = parseAndValidateBedrockRecommendations(
      rawText,
      numericBudget,
      input.category || 'Any'
    );

    return {
      isMock: false,
      sourceLabel: `Amazon Bedrock (${modelId})`,
      budget: numericBudget,
      recommendations,
    };
  } catch (err) {
    const errObj = err as {
      name?: string;
      message?: string;
      $metadata?: { httpStatusCode?: number };
    };
    // Privacy-safe CloudWatch diagnostic log (never logs user preferences, interests, or tokens)
    console.warn('Bedrock invocation failed; falling back to Curated Gift Guide.', {
      errorName: errObj?.name || 'Error',
      errorMessage: errObj?.message || 'Unknown error',
      httpStatusCode: errObj?.$metadata?.httpStatusCode ?? null,
      modelId,
      region,
      budget: numericBudget,
    });

    return buildFallbackSafe(
      input,
      'Curated Gift Guide (Bedrock unavailable — catalog recommendations)'
    );
  }
}

/**
 * Santa's AI Gift Assistant Lambda.
 * - When ENABLE_BEDROCK === 'true', invokes Amazon Bedrock (Converse API) and
 *   returns real AI recommendations with isMock: false.
 * - Otherwise (or if Bedrock access fails), returns honest fallback suggestions
 *   marked isMock: true so the app never misrepresents catalog data as live AI.
 */
export const handler: Handler<GiftAssistantEvent, GiftSuggestionsResponse> = async (event) => {
  return executeGiftAssistant(event);
};
