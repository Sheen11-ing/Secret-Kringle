import { Amplify } from 'aws-amplify';
import { generateClient } from 'aws-amplify/data';

// Optional glob import: loads amplify_outputs.json when deployed on AWS Amplify
// or created by `npx ampx sandbox`, without breaking local builds when absent.
const outputModules = import.meta.glob('../../amplify_outputs.json', { eager: true });
const rawOutputsModule = outputModules['../../amplify_outputs.json'];
const amplifyOutputs = rawOutputsModule?.default ?? rawOutputsModule ?? null;

let configured = false;
let dataClient = null;

export const isAwsBackendEnabled = Boolean(
  amplifyOutputs && (amplifyOutputs.auth || amplifyOutputs.data)
);

export function initAmplify() {
  if (!configured && isAwsBackendEnabled) {
    Amplify.configure(amplifyOutputs);
    configured = true;
  }
  return isAwsBackendEnabled;
}

export function getDataClient() {
  if (!isAwsBackendEnabled) {
    return null;
  }
  initAmplify();
  if (!dataClient) {
    dataClient = generateClient();
  }
  return dataClient;
}

/**
 * Normalizes GraphQL response arrays and throws readable error messages.
 */
export function unwrapGraphql(result, fallbackMessage = 'Backend request failed.') {
  if (result?.errors?.length) {
    throw new Error(result.errors[0].message || fallbackMessage);
  }
  return result?.data;
}
