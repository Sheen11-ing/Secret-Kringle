import { defineFunction } from '@aws-amplify/backend';

export const getMyAssignment = defineFunction({
  name: 'get-my-assignment',
  entry: './handler.ts',
  resourceGroupName: 'data',
  timeoutSeconds: 10,
});
