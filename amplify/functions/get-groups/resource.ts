import { defineFunction } from '@aws-amplify/backend';

export const getGroups = defineFunction({
  name: 'get-groups',
  entry: './handler.ts',
  resourceGroupName: 'data',
  timeoutSeconds: 10,
});
