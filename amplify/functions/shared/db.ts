import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

const rawClient = new DynamoDBClient({});

export const docClient = DynamoDBDocumentClient.from(rawClient, {
  marshallOptions: {
    removeUndefinedValues: true,
  },
});

export function getRequiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function getCallerSub(identity: unknown): string {
  const id = identity as { sub?: string; claims?: { sub?: string } } | null | undefined;
  const sub = id?.sub ?? id?.claims?.sub;
  if (!sub) {
    throw new Error('Authentication required.');
  }
  return sub;
}
