import { BedrockRuntimeClient, ConverseCommand } from '@aws-sdk/client-bedrock-runtime';
import type { Handler } from 'aws-lambda';
import { getCallerSub } from '../shared/db';
import {
  generateFallbackGiftSuggestions,
  type GiftRecommendation,
  type GiftSuggestionInput,
  type GiftSuggestionsResponse,
} from '../shared/giftCatalog';

interface GiftAssistantEvent {
  arguments: GiftSuggestionInput;
  identity?: unknown;
}

const bedrockClient = new BedrockRuntimeClient({});

/**
 * Santa's AI Gift Assistant Lambda.
 * - When ENABLE_BEDROCK === 'true', invokes Amazon Bedrock (Converse API) and
 *   returns real AI recommendations with isMock: false.
 * - Otherwise (or if Bedrock access fails), returns honest fallback suggestions
 *   marked isMock: true so the app never misrepresents demo data as live AI.
 */
export const handler: Handler<GiftAssistantEvent, GiftSuggestionsResponse> = async (event) => {
  getCallerSub(event.identity);
  const input = event.arguments ?? {};
  const numericBudget = Math.max(10, Number(input.budget) || 30);

  if (process.env.ENABLE_BEDROCK !== 'true') {
    return generateFallbackGiftSuggestions(input);
  }

  const modelId = process.env.BEDROCK_MODEL_ID || 'amazon.nova-micro-v1:0';
  const prompt = [
    `You are Santa's AI Gift Assistant. Recommend 4 thoughtful Christmas gifts strictly under $${numericBudget}.`,
    `Recipient interests: ${input.interests || 'Not specified'}`,
    `Hobbies: ${input.hobbies || 'Not specified'}`,
    `Preferences: ${input.preferences || 'Not specified'}`,
    `Wishlist summary: ${input.wishlistSummary || 'None provided'}`,
    `Preferred category: ${input.category || 'Any'}`,
    'Respond ONLY with valid JSON array of 4 objects having keys: id, name, category, estimatedPrice (number <= budget), description, whyItMatches.',
  ].join('\n');

  try {
    const response = await bedrockClient.send(
      new ConverseCommand({
        modelId,
        messages: [{ role: 'user', content: [{ text: prompt }] }],
        inferenceConfig: { maxTokens: 700, temperature: 0.7 },
      })
    );

    const rawText = response.output?.message?.content?.[0]?.text ?? '';
    const jsonMatch = rawText.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('Model response did not include valid JSON array.');
    }

    const parsed = JSON.parse(jsonMatch[0]) as GiftRecommendation[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error('Model returned empty recommendations.');
    }

    const recommendations: GiftRecommendation[] = parsed.slice(0, 5).map((item, idx) => ({
      id: item.id || `ai-rec-${idx + 1}`,
      name: String(item.name || 'Thoughtful Holiday Gift'),
      category: String(item.category || input.category || 'Gift Idea'),
      estimatedPrice: Math.min(numericBudget, Math.max(5, Math.round(Number(item.estimatedPrice) || numericBudget * 0.8))),
      description: String(item.description || ''),
      whyItMatches: String(item.whyItMatches || 'Matches recipient interests within budget.'),
    }));

    return {
      isMock: false,
      sourceLabel: `Amazon Bedrock (${modelId})`,
      budget: numericBudget,
      recommendations,
    };
  } catch (err) {
    console.warn('Bedrock invocation failed, falling back to catalog:', err);
    return generateFallbackGiftSuggestions(
      input,
      'Curated Gift Guide (Bedrock unavailable — catalog recommendations)'
    );
  }
};
