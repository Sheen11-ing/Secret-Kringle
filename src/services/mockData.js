export const DEMO_PASSWORD = 'holiday';

export const CHRISTMAS_QUIZ_QUESTIONS = [
  {
    id: 'q1',
    question: 'In the song "The Twelve Days of Christmas", what is given on the 5th day?',
    options: ['Five golden rings', 'Five calling birds', 'Five French hens', 'Five turtle doves'],
    correctIndex: 0,
  },
  {
    id: 'q2',
    question: 'Which country is credited with starting the tradition of putting up a Christmas tree?',
    options: ['France', 'Germany', 'Norway', 'Canada'],
    correctIndex: 1,
  },
  {
    id: 'q3',
    question: 'How many reindeer pull Santa’s sleigh in the classic poem (including Rudolph)?',
    options: ['Seven', 'Eight', 'Nine', 'Ten'],
    correctIndex: 2,
  },
  {
    id: 'q4',
    question: 'What warm spiced holiday drink is traditionally served with cinnamon and nutmeg?',
    options: ['Eggnog', 'Lemonade', 'Iced matcha', 'Horchata'],
    correctIndex: 0,
  },
  {
    id: 'q5',
    question: 'In "Home Alone", where is the McCallister family flying when they accidentally leave Kevin behind?',
    options: ['London', 'Paris', 'New York', 'Rome'],
    correctIndex: 1,
  },
];

export function createSeedDatabase() {
  const users = [
    {
      id: 'u-alex',
      name: 'Alex Rivera',
      email: 'alex@secretkringle.demo',
      password: DEMO_PASSWORD,
      city: 'Austin, TX',
      interests: 'Specialty coffee, board games, weekend hiking',
      avatarColor: '#1b4332',
    },
    {
      id: 'u-maya',
      name: 'Maya Lin',
      email: 'maya@secretkringle.demo',
      password: DEMO_PASSWORD,
      city: 'Seattle, WA',
      interests: 'Matcha tea, cozy fiction, watercolor painting',
      avatarColor: '#b22222',
    },
    {
      id: 'u-sam',
      name: 'Samira Patel',
      email: 'samira@secretkringle.demo',
      password: DEMO_PASSWORD,
      city: 'Chicago, IL',
      interests: 'Sourdough baking, vinyl records, indoor plants',
      avatarColor: '#8f6b10',
    },
    {
      id: 'u-leo',
      name: 'Leo Vance',
      email: 'leo@secretkringle.demo',
      password: DEMO_PASSWORD,
      city: 'Denver, CO',
      interests: 'Camping gear, hot sauce, mechanical keyboards',
      avatarColor: '#24523e',
    },
    {
      id: 'u-chloe',
      name: 'Chloe Bennett',
      email: 'chloe@secretkringle.demo',
      password: DEMO_PASSWORD,
      city: 'Boston, MA',
      interests: 'Scented candles, jigsaw puzzles, herbal tea',
      avatarColor: '#7a2e2e',
    },
  ];

  const groups = [
    {
      id: 'grp-winter-crew',
      name: 'Winter Wonderland Crew',
      inviteCode: 'WINTER25',
      budget: 30,
      exchangeDate: '2026-12-25',
      description: 'College friends across 5 cities celebrating Christmas together!',
      organizerId: 'u-alex',
      participantIds: ['u-alex', 'u-maya', 'u-sam', 'u-leo', 'u-chloe'],
      exclusions: [
        { id: 'ex-1', personA: 'u-alex', personB: 'u-maya' },
      ],
      drawStatus: 'pending',
      createdAt: '2026-12-01T10:00:00.000Z',
    },
    {
      id: 'grp-family-hearth',
      name: 'Family Hearth Exchange',
      inviteCode: 'HEARTH26',
      budget: 45,
      exchangeDate: '2026-12-24',
      description: 'Cozy family gift exchange across time zones.',
      organizerId: 'u-alex',
      participantIds: ['u-alex', 'u-maya', 'u-sam', 'u-leo'],
      exclusions: [],
      drawStatus: 'completed',
      createdAt: '2026-12-03T15:00:00.000Z',
    },
  ];

  // Server-side private draw table simulation: never sent in bulk to components.
  const draws = {
    'grp-family-hearth': {
      generatedAt: '2026-12-10T18:30:00.000Z',
      revealedUserIds: [],
      assignments: {
        'u-alex': 'u-sam',
        'u-sam': 'u-leo',
        'u-leo': 'u-maya',
        'u-maya': 'u-alex',
      },
    },
  };

  const wishlists = {
    'u-alex': [
      {
        id: 'w-1',
        title: 'Ceramic Pour-Over Coffee Dripper',
        price: 26,
        link: 'https://example.com/coffee-dripper',
        description: 'Forest green or matte cream glaze preferred.',
        preference: 'Kitchen & Coffee',
      },
      {
        id: 'w-2',
        title: 'Travel Catan Card Game',
        price: 18,
        link: 'https://example.com/catan-card',
        description: 'Great compact game for holiday trips.',
        preference: 'Games',
      },
    ],
    'u-maya': [
      {
        id: 'w-3',
        title: 'Ceremonial Matcha Whisk Set',
        price: 28,
        link: 'https://example.com/matcha-set',
        description: 'Bamboo whisk + ceramic bowl in earthy tones.',
        preference: 'Tea & Cozy',
      },
      {
        id: 'w-4',
        title: 'Pocket Watercolor Field Kit',
        price: 24,
        link: 'https://example.com/watercolor-kit',
        description: '12-color palette for travel sketching.',
        preference: 'Art & Crafts',
      },
    ],
    'u-sam': [
      {
        id: 'w-5',
        title: 'Banneton Sourdough Proofing Basket',
        price: 25,
        link: 'https://example.com/banneton',
        description: '9-inch round rattan basket with linen liner.',
        preference: 'Baking',
      },
      {
        id: 'w-6',
        title: 'Hanging Ceramic Planter',
        price: 29,
        link: 'https://example.com/planter',
        description: 'Warm white pot for a trailing pothos plant.',
        preference: 'Home & Plants',
      },
    ],
    'u-leo': [
      {
        id: 'w-7',
        title: 'Artisan Hot Sauce Trio Pack',
        price: 27,
        link: 'https://example.com/hot-sauce',
        description: 'Smoky chipotle or habanero flavors welcome!',
        preference: 'Food & Spice',
      },
      {
        id: 'w-8',
        title: 'Insulated Camp Mug',
        price: 22,
        link: 'https://example.com/camp-mug',
        description: '12oz stainless mug with lid.',
        preference: 'Outdoors',
      },
    ],
    'u-chloe': [
      {
        id: 'w-9',
        title: 'Winter Pine & Cedar Soy Candle',
        price: 24,
        link: 'https://example.com/pine-candle',
        description: 'Love subtle woody scents (not overly sweet).',
        preference: 'Home & Cozy',
      },
      {
        id: 'w-10',
        title: '1000-Piece Snowy Village Puzzle',
        price: 21,
        link: 'https://example.com/winter-puzzle',
        description: 'Something relaxing to build over Christmas week.',
        preference: 'Puzzles',
      },
    ],
  };

  const partyHub = {
    potluck: [
      {
        id: 'pot-1',
        item: 'Spiced Mulled Apple Cider',
        category: 'Drinks',
        broughtById: 'u-alex',
        broughtByName: 'Alex Rivera',
      },
      {
        id: 'pot-2',
        item: 'Gingerbread Crinkle Cookies',
        category: 'Dessert',
        broughtById: 'u-sam',
        broughtByName: 'Samira Patel',
      },
      {
        id: 'pot-3',
        item: 'Baked Brie with Cranberry Glaze',
        category: 'Appetizer',
        broughtById: 'u-maya',
        broughtByName: 'Maya Lin',
      },
    ],
    photos: [
      {
        id: 'ph-1',
        challenge: 'Coziest Mug & Holiday Sweater',
        caption: 'First snowfall mug check from Denver!',
        imageUrl: 'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=800&q=80',
        submittedBy: 'Leo Vance',
      },
      {
        id: 'ph-2',
        challenge: 'Twinkle Lights Corner',
        caption: 'Tree lights up in Seattle.',
        imageUrl: 'https://images.unsplash.com/photo-1543589077-47d81606c1bf?auto=format&fit=crop&w=800&q=80',
        submittedBy: 'Maya Lin',
      },
    ],
    mediaLinks: [
      {
        id: 'med-1',
        type: 'Music Playlist',
        title: 'Cozy Acoustic Christmas Classics',
        url: 'https://open.spotify.com',
        sharedBy: 'Samira Patel',
      },
      {
        id: 'med-2',
        type: 'Movie Pick',
        title: 'Klaus (Animated Holiday Classic)',
        url: 'https://www.imdb.com/title/tt4729430/',
        sharedBy: 'Chloe Bennett',
      },
    ],
    anonymousMessages: [
      {
        id: 'msg-1',
        text: 'Even though we are in 5 different cities this year, having you all in this group makes it feel like home.',
        createdAt: '2026-12-16T14:20:00.000Z',
        tag: 'Festive Cheer',
      },
      {
        id: 'msg-2',
        text: 'To whoever gets my name: homemade cookies always earn bonus Santa points!',
        createdAt: '2026-12-17T09:15:00.000Z',
        tag: 'Secret Hint',
      },
    ],
  };

  return {
    users,
    groups,
    draws,
    wishlists,
    partyHub,
  };
}
