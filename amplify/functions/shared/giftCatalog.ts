export interface GiftSuggestionInput {
  interests?: string;
  hobbies?: string;
  preferences?: string;
  wishlistSummary?: string;
  budget?: number;
  category?: string;
}

export interface GiftRecommendation {
  id: string;
  name: string;
  category: string;
  estimatedPrice: number;
  description: string;
  whyItMatches: string;
}

export interface GiftSuggestionsResponse {
  isMock: boolean;
  sourceLabel: string;
  budget: number;
  recommendations: GiftRecommendation[];
}

const GIFT_CATALOG = [
  {
    keywords: ['coffee', 'espresso', 'tea', 'matcha', 'drink', 'mug'],
    category: 'Food & Drink',
    title: 'Artisan Pour-Over & Spiced Roast Set',
    priceRatio: 0.85,
    description: 'Single-origin winter roast paired with a minimalist ceramic dripper.',
    reasonTemplate: 'Tailored to their love of warm beverages and cozy morning rituals.',
  },
  {
    keywords: ['bake', 'baking', 'cook', 'kitchen', 'sourdough', 'food'],
    category: 'Kitchen & Cozy',
    title: 'Holiday Baking Apron & Copper Measuring Set',
    priceRatio: 0.8,
    description: 'Heavyweight cotton apron with engraved measuring spoons.',
    reasonTemplate: 'Pairs neatly with their cooking and baking interests while staying under budget.',
  },
  {
    keywords: ['game', 'board', 'puzzle', 'card', 'trivia'],
    category: 'Games & Puzzles',
    title: 'Pocket Strategy Board Game + Holiday Trivia Tin',
    priceRatio: 0.72,
    description: 'Compact tabletop game easy to bring to family gatherings.',
    reasonTemplate: 'Great fit for game nights and easy to pack if traveling.',
  },
  {
    keywords: ['plant', 'garden', 'candle', 'home', 'cozy', 'knit'],
    category: 'Home & Cozy',
    title: 'Cedarwood Soy Candle & Speckled Planter Duo',
    priceRatio: 0.9,
    description: 'Hand-poured winter pine candle in a reusable ceramic vessel.',
    reasonTemplate: 'Matches their cozy home aesthetic without guessing clothing sizes.',
  },
  {
    keywords: ['art', 'paint', 'watercolor', 'book', 'read', 'fiction', 'sketch'],
    category: 'Books & Creative',
    title: 'Hardcover Cozy Mystery + Brass Bookmark Set',
    priceRatio: 0.75,
    description: 'Winter-themed page-turner paired with an engraved reading clip.',
    reasonTemplate: 'Ideal for creative downtime during the holiday break.',
  },
  {
    keywords: ['camp', 'hike', 'outdoor', 'travel', 'hot sauce', 'keyboard', 'tech'],
    category: 'Outdoors & Tech',
    title: 'Insulated Trail Tumbler & Cable Organizer Pouch',
    priceRatio: 0.88,
    description: 'Double-wall stainless tumbler with a tidy waxed-canvas gear pouch.',
    reasonTemplate: 'Practical everyday upgrade suited to outdoor adventures and desk setups.',
  },
];

const FALLBACK_SUGGESTIONS = [
  {
    category: 'Cozy Classics',
    title: 'Festive Hot Cocoa & Ceramic Mug Gift Box',
    priceRatio: 0.7,
    description: 'Small-batch dark cocoa, peppermint bark, and a stoneware mug.',
    reasonTemplate: 'A universally loved winter treat that respects your group budget.',
  },
  {
    category: 'Practical & Desk',
    title: 'Minimalist Leatherette Notebook & Brass Pen',
    priceRatio: 0.82,
    description: 'Dot-grid journal for New Year goals paired with a weighted pen.',
    reasonTemplate: 'Thoughtful, useful across every city, and easy to ship.',
  },
  {
    category: 'Experiences & Fun',
    title: 'Gourmet Snack & Spice Tasting Flight',
    priceRatio: 0.92,
    description: 'Curated sampler of sweet and savory artisan snacks.',
    reasonTemplate: 'Delivers a surprise tasting experience right to their doorstep.',
  },
];

export function generateFallbackGiftSuggestions(
  input: GiftSuggestionInput,
  sourceLabel = 'Curated Gift Guide (Bedrock not enabled — catalog recommendations)'
): GiftSuggestionsResponse {
  const numericBudget = Math.max(10, Number(input.budget) || 30);
  const interests = input.interests ?? '';
  const hobbies = input.hobbies ?? '';
  const preferences = input.preferences ?? '';
  const wishlistSummary = input.wishlistSummary ?? '';
  const category = input.category ?? 'Any';

  const combinedText = `${interests} ${hobbies} ${preferences} ${wishlistSummary} ${category}`.toLowerCase();
  if (!combinedText.trim() && !interests.trim()) {
    throw new Error(
      "Please share at least one interest, hobby, or wishlist note for Santa's assistant."
    );
  }

  const scored = GIFT_CATALOG.map((item) => {
    const keywordHits = item.keywords.filter((kw) => combinedText.includes(kw)).length;
    const categoryBonus =
      category &&
      category !== 'Any' &&
      item.category.toLowerCase().includes(category.toLowerCase())
        ? 2
        : 0;
    return { ...item, score: keywordHits + categoryBonus };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  const selected = [...scored];
  for (const fallback of FALLBACK_SUGGESTIONS) {
    if (selected.length >= 4) break;
    selected.push({ ...fallback, keywords: [], score: 0 });
  }

  const recommendations: GiftRecommendation[] = selected.slice(0, 4).map((item, idx) => ({
    id: `ai-rec-${idx + 1}`,
    name: item.title,
    category: item.category,
    estimatedPrice: Math.min(numericBudget, Math.max(8, Math.round(numericBudget * item.priceRatio))),
    description: item.description,
    whyItMatches:
      wishlistSummary.trim() && idx === 0
        ? `${item.reasonTemplate} Also complements their wishlist notes.`
        : item.reasonTemplate,
  }));

  return {
    isMock: true,
    sourceLabel,
    budget: numericBudget,
    recommendations,
  };
}
