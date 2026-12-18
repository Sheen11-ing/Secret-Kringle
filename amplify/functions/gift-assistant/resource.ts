import { defineFunction } from '@aws-amplify/backend';

export const giftAssistant = defineFunction({
  name: 'gift-assistant',
  entry: './handler.ts',
  resourceGroupName: 'data',
  timeoutSeconds: 20,
  environment: {
    // Flip to 'true' once Amazon Bedrock model access is enabled in your AWS account
    ENABLE_BEDROCK: 'false',
    BEDROCK_MODEL_ID: 'amazon.nova-micro-v1:0',
  },
});
