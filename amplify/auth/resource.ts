import { defineAuth } from '@aws-amplify/backend';

/**
 * Amazon Cognito Authentication for Secret Kringle.
 * Supports email + password signup/signin matching src/services/authService.js.
 * Extra profile fields (city, interests, avatarColor) live in UserProfile table
 * so users can update them freely via updateProfile() without Cognito schema locks.
 */
export const auth = defineAuth({
  loginWith: {
    email: true,
  },
  userAttributes: {
    fullname: {
      required: true,
      mutable: true,
    },
  },
});
