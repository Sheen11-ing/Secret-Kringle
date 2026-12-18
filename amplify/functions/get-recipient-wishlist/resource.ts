import { defineFunction } from '@aws-amplify/backend';

export const getRecipientWishlist = defineFunction({
  name: 'get-recipient-wishlist',
  entry: './handler.ts',
  resourceGroupName: 'data',
  timeoutSeconds: 10,
});
