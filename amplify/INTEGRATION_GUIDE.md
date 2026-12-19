# Secret Kringle — Backend Integration Guide

This `amplify/` backend matches every logical function in `src/services/*`.

## 1. Deploy Your AWS Sandbox (Requires AWS Credentials)

1. Install AWS CLI (or set `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, and `AWS_REGION` in your terminal).
2. From the repository root:
   ```bash
   npx ampx sandbox
   ```
3. Wait until it generates `amplify_outputs.json` in the project root (already gitignored).

## 2. Optional: Enable Live Amazon Bedrock AI

1. Enable access to **Amazon Nova Micro** (`amazon.nova-micro-v1:0`) in the AWS Bedrock console for your region.
2. In `amplify/functions/gift-assistant/resource.ts`, change:
   ```ts
   ENABLE_BEDROCK: 'true',
   ```
3. The sandbox will redeploy automatically. Until then, the Lambda returns honest fallback suggestions with `isMock: true`.

## 3. Mapping Frontend Services → Amplify Backend

| Frontend Service (`src/services/*`) | Amplify Backend Operation |
| :--- | :--- |
| `authService.js` (`signUp`, `signIn`, `signOut`, `getCurrentUser`, `updateProfile`) | `aws-amplify/auth` + `UserProfile` model |
| `groupService.js` (`createGroup`, `lookupGroupByCode`, `joinGroup`, `updateGroupSettings`, `addExclusionRule`, `removeExclusionRule`) | `client.mutations.manageGroup({ action, ... })` |
| `groupService.js` (`getMyGroups`, `getGroupDetails`) | `client.queries.getMyGroups()` / `client.queries.getGroupDetails({ groupId })` (via `getGroups` Lambda; direct `Group` GraphQL access disabled) |
| `santaService.js` (`generateDraw`) | `client.mutations.generateDraw({ groupId })` |
| `santaService.js` (`getMyAssignment`) | `client.queries.getMyAssignment({ groupId })` |
| `santaService.js` (`handleDropoutReassignment`) | `client.mutations.handleDropoutReassignment({ groupId, droppedUserId })` |
| `wishlistService.js` (`getMyWishlist`, `saveWishlistItem`, `deleteWishlistItem`) | `client.models.WishlistItem.*` (owner-only) |
| `wishlistService.js` (`getAuthorizedRecipientWishlist`) | `client.queries.getAuthorizedRecipientWishlist({ groupId, targetUserId })` |
| `giftAssistantService.js` (`getGiftSuggestions`) | `client.queries.getGiftSuggestions({ ... })` |
| `partyHubService.js` (`getPartyHubData`, `addPotluckItem`, `removePotluckItem`, `addPhotoChallengeEntry`, `addSharedMediaLink`, `addAnonymousMessage`) | `client.models.PotluckItem`, `PhotoEntry`, `MediaLink`, `AnonymousMessage` |

## 4. Security Highlights for Your Demo

- Secret Santa assignments live in a **private CDK DynamoDB table** (`SecretSantaDraws`) with **zero** GraphQL access, `RemovalPolicy.RETAIN`, and point-in-time recovery enabled.
- `UserProfile` is strictly owner-only (`create`, `read`, `update`) via Cognito `sub`; participant profiles for a group are hydrated server-side with `BatchGetCommand` and emails omitted for other users.
- `Group` disables all direct GraphQL model queries, mutations, and subscriptions; all group reads and mutations go through `getGroups` and `manageGroup` Lambdas enforcing membership, invite-code privacy, participant validation on exclusions, and organizer checks.
- `getMyAssignment` verifies the Cognito caller's `sub` and returns **only** that user's match.
- `WishlistItem` is strictly owner-only on GraphQL; recipients' wishlists are returned solely via `getAuthorizedRecipientWishlist`.
- `PotluckItem` prevents spoofing `broughtById` on create and restricts update/delete to the owner. `PhotoEntry`, `MediaLink`, and `AnonymousMessage` disallow update/delete via GraphQL.
- `AnonymousMessage` does **not** store or return sender IDs.
