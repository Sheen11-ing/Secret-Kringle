import { defineFunction } from '@aws-amplify/backend';

export const generateDraw = defineFunction({
  name: 'generate-draw',
  entry: './handler.ts',
  resourceGroupName: 'data',
  timeoutSeconds: 15,
});
