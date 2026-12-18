import { defineFunction } from '@aws-amplify/backend';

export const dropoutReassignment = defineFunction({
  name: 'dropout-reassignment',
  entry: './handler.ts',
  resourceGroupName: 'data',
  timeoutSeconds: 10,
});
