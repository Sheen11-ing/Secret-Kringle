import { defineFunction } from '@aws-amplify/backend';

export const manageGroup = defineFunction({
  name: 'manage-group',
  entry: './handler.ts',
  resourceGroupName: 'data',
  timeoutSeconds: 10,
});
