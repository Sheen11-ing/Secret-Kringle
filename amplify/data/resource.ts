import { type ClientSchema, a, defineData } from '@aws-amplify/backend';
import { dropoutReassignment } from '../functions/dropout-reassignment/resource';
import { generateDraw } from '../functions/generate-draw/resource';
import { getMyAssignment } from '../functions/get-my-assignment/resource';
import { getRecipientWishlist } from '../functions/get-recipient-wishlist/resource';
import { giftAssistant } from '../functions/gift-assistant/resource';
import { manageGroup } from '../functions/manage-group/resource';

/**
 * Secret Kringle Data Schema (Amazon DynamoDB via AWS AppSync).
 *
 * Security & Privacy Highlights:
 * - Secret Santa draws are stored in a PRIVATE CDK DynamoDB table created in
 *   amplify/backend.ts (never exposed on GraphQL).
 * - WishlistItem is strictly owner-only for direct GraphQL reads/writes;
 *   Secret Santa recipients' wishlists are returned solely via getRecipientWishlist Lambda.
 * - AnonymousMessage intentionally omits sender ID so anonymity is real server-side.
 * - Group creation, invite-code joining, settings, and exclusions run through manageGroup Lambda.
 */
const schema = a.schema({
  ExclusionPair: a.customType({
    id: a.string().required(),
    personA: a.string().required(),
    personB: a.string().required(),
  }),

  SafeUserProfile: a.customType({
    id: a.string().required(),
    name: a.string().required(),
    email: a.string(),
    city: a.string(),
    interests: a.string(),
    avatarColor: a.string(),
  }),

  GroupRecord: a.customType({
    id: a.string().required(),
    name: a.string().required(),
    inviteCode: a.string().required(),
    budget: a.float().required(),
    exchangeDate: a.string().required(),
    description: a.string(),
    organizerId: a.string().required(),
    participantIds: a.string().array().required(),
    exclusions: a.ref('ExclusionPair').array().required(),
    drawStatus: a.string().required(),
    createdAt: a.string().required(),
  }),

  DrawResult: a.customType({
    drawStatus: a.string().required(),
    generatedAt: a.string().required(),
    participantCount: a.integer().required(),
  }),

  AssignmentResult: a.customType({
    groupId: a.string().required(),
    generatedAt: a.string().required(),
    recipient: a.ref('SafeUserProfile').required(),
  }),

  DropoutResult: a.customType({
    removedUserId: a.string().required(),
    reassignedGiverCount: a.integer().required(),
  }),

  WishlistItemRecord: a.customType({
    id: a.string().required(),
    ownerId: a.string().required(),
    title: a.string().required(),
    price: a.float(),
    link: a.string(),
    description: a.string(),
    preference: a.string(),
  }),

  GiftRecommendation: a.customType({
    id: a.string().required(),
    name: a.string().required(),
    category: a.string().required(),
    estimatedPrice: a.float().required(),
    description: a.string().required(),
    whyItMatches: a.string().required(),
  }),

  GiftSuggestionsResponse: a.customType({
    isMock: a.boolean().required(),
    sourceLabel: a.string().required(),
    budget: a.float().required(),
    recommendations: a.ref('GiftRecommendation').array().required(),
  }),

  // --- DynamoDB Models ---

  UserProfile: a
    .model({
      id: a.id().required(),
      name: a.string().required(),
      email: a.string().required(),
      city: a.string().default(''),
      interests: a.string().default(''),
      avatarColor: a.string().default('#1b4332'),
    })
    .authorization((allow) => [
      allow.ownerDefinedIn('id').to(['create', 'read', 'update', 'delete']),
      allow.authenticated().to(['read']),
    ]),

  Group: a
    .model({
      id: a.id().required(),
      name: a.string().required(),
      inviteCode: a.string().required(),
      budget: a.float().required(),
      exchangeDate: a.string().required(),
      description: a.string().default(''),
      organizerId: a.string().required(),
      participantIds: a.string().array().required(),
      exclusions: a.ref('ExclusionPair').array().required(),
      drawStatus: a.string().default('pending'),
      createdAt: a.string().required(),
    })
    .authorization((allow) => [allow.authenticated().to(['read'])]),

  WishlistItem: a
    .model({
      ownerId: a.string().required(),
      title: a.string().required(),
      price: a.float(),
      link: a.string().default(''),
      description: a.string().default(''),
      preference: a.string().default('General'),
    })
    .authorization((allow) => [
      allow.ownerDefinedIn('ownerId').to(['create', 'read', 'update', 'delete']),
    ]),

  // Party Hub models (optional groupId supports future per-group hubs while
  // staying compatible with the current global Party Hub page)
  PotluckItem: a
    .model({
      groupId: a.string().default('global'),
      item: a.string().required(),
      category: a.string().default('Main Dish'),
      broughtById: a.string().required(),
      broughtByName: a.string().required(),
    })
    .authorization((allow) => [
      allow.authenticated().to(['read', 'create']),
      allow.ownerDefinedIn('broughtById').to(['delete']),
    ]),

  PhotoEntry: a
    .model({
      groupId: a.string().default('global'),
      challenge: a.string().default('Festive Moment'),
      caption: a.string().required(),
      imageUrl: a.string().required(),
      submittedBy: a.string().required(),
    })
    .authorization((allow) => [allow.authenticated().to(['read', 'create'])]),

  MediaLink: a
    .model({
      groupId: a.string().default('global'),
      type: a.string().default('Music Playlist'),
      title: a.string().required(),
      url: a.string().required(),
      sharedBy: a.string().required(),
    })
    .authorization((allow) => [allow.authenticated().to(['read', 'create'])]),

  AnonymousMessage: a
    .model({
      groupId: a.string().default('global'),
      text: a.string().required(),
      tag: a.string().default('Festive Cheer'),
      // Intentionally NO senderId field — true anonymity!
    })
    .authorization((allow) => [allow.authenticated().to(['read', 'create'])]),

  // --- Custom Lambda Queries & Mutations ---

  manageGroup: a
    .mutation()
    .arguments({
      action: a.string().required(),
      groupId: a.string(),
      inviteCode: a.string(),
      name: a.string(),
      budget: a.float(),
      exchangeDate: a.string(),
      description: a.string(),
      personA: a.string(),
      personB: a.string(),
      exclusionId: a.string(),
    })
    .returns(a.ref('GroupRecord').required())
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(manageGroup)),

  generateDraw: a
    .mutation()
    .arguments({
      groupId: a.string().required(),
    })
    .returns(a.ref('DrawResult').required())
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(generateDraw)),

  getMyAssignment: a
    .query()
    .arguments({
      groupId: a.string().required(),
    })
    .returns(a.ref('AssignmentResult'))
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(getMyAssignment)),

  handleDropoutReassignment: a
    .mutation()
    .arguments({
      groupId: a.string().required(),
      droppedUserId: a.string().required(),
    })
    .returns(a.ref('DropoutResult').required())
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(dropoutReassignment)),

  getAuthorizedRecipientWishlist: a
    .query()
    .arguments({
      groupId: a.string().required(),
      targetUserId: a.string().required(),
    })
    .returns(a.ref('WishlistItemRecord').array().required())
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(getRecipientWishlist)),

  getGiftSuggestions: a
    .query()
    .arguments({
      interests: a.string(),
      hobbies: a.string(),
      preferences: a.string(),
      wishlistSummary: a.string(),
      budget: a.float(),
      category: a.string(),
    })
    .returns(a.ref('GiftSuggestionsResponse').required())
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(giftAssistant)),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'userPool',
  },
});
