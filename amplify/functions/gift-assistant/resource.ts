import { defineFunction } from '@aws-amplify/backend';

export const giftAssistant = defineFunction({
  name: 'gift-assistant',
  entry: './handler.ts',
  resourceGroupName: 'data',
  timeoutSeconds: 20,
  environment: {
    // Live Amazon Bedrock integration (falls back cleanly to curated catalog if unavailable)
    ENABLE_BEDROCK: 'true',
    BEDROCK_MODEL_ID: 'amazon.nova-micro-v1:0',
  },
});
