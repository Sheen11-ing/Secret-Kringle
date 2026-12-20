import { defineBackend } from '@aws-amplify/backend';
import { RemovalPolicy, Stack } from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { auth } from './auth/resource';
import { data } from './data/resource';
import { dropoutReassignment } from './functions/dropout-reassignment/resource';
import { generateDraw } from './functions/generate-draw/resource';
import { getGroups } from './functions/get-groups/resource';
import { getMyAssignment } from './functions/get-my-assignment/resource';
import { getRecipientWishlist } from './functions/get-recipient-wishlist/resource';
import { giftAssistant } from './functions/gift-assistant/resource';
import { manageGroup } from './functions/manage-group/resource';

/**
 * AWS Amplify Gen 2 backend entry point for Secret Kringle.
 * Wires Cognito Auth, DynamoDB/AppSync Data, all custom Lambda functions,
 * and a PRIVATE SecretSantaDraws table that is never exposed over GraphQL.
 */
export const backend = defineBackend({
  auth,
  data,
  getGroups,
  manageGroup,
  generateDraw,
  getMyAssignment,
  dropoutReassignment,
  getRecipientWishlist,
  giftAssistant,
});

const tables = backend.data.resources.tables;
const groupTable = tables.Group;
const profileTable = tables.UserProfile;
const wishlistTable = tables.WishlistItem;
const dataStack = Stack.of(groupTable);

// Private server-side table for Secret Santa assignment maps (no AppSync exposure!)
// RETAIN protects production assignment data from accidental stack deletion;
// point-in-time recovery enables continuous backups for up to 35 days.
const drawTable = new dynamodb.Table(dataStack, 'SecretSantaDraws', {
  partitionKey: { name: 'groupId', type: dynamodb.AttributeType.STRING },
  billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
  removalPolicy: RemovalPolicy.RETAIN,
  pointInTimeRecoverySpecification: {
    pointInTimeRecoveryEnabled: true,
  },
});

// Helper to cast Amplify function construct to CDK Lambda Function
const asFn = (fn: { resources: { lambda: unknown } }) => fn.resources.lambda as lambda.Function;

// 1. getGroups Lambda — read-only Group, Profile, and Draw tables
const getGroupsFn = asFn(backend.getGroups);
groupTable.grantReadData(getGroupsFn);
profileTable.grantReadData(getGroupsFn);
drawTable.grantReadData(getGroupsFn);
getGroupsFn.addEnvironment('GROUP_TABLE_NAME', groupTable.tableName);
getGroupsFn.addEnvironment('PROFILE_TABLE_NAME', profileTable.tableName);
getGroupsFn.addEnvironment('DRAW_TABLE_NAME', drawTable.tableName);

// 2. manageGroup Lambda — read/write Group table; read-only Profile + Draw tables for hydration & locks
const manageGroupFn = asFn(backend.manageGroup);
groupTable.grantReadWriteData(manageGroupFn);
profileTable.grantReadData(manageGroupFn);
drawTable.grantReadData(manageGroupFn);
manageGroupFn.addEnvironment('GROUP_TABLE_NAME', groupTable.tableName);
manageGroupFn.addEnvironment('PROFILE_TABLE_NAME', profileTable.tableName);
manageGroupFn.addEnvironment('DRAW_TABLE_NAME', drawTable.tableName);

// 3. generateDraw Lambda — read/write Group + private Draw tables
const generateDrawFn = asFn(backend.generateDraw);
groupTable.grantReadWriteData(generateDrawFn);
drawTable.grantReadWriteData(generateDrawFn);
generateDrawFn.addEnvironment('GROUP_TABLE_NAME', groupTable.tableName);
generateDrawFn.addEnvironment('DRAW_TABLE_NAME', drawTable.tableName);

// 4. getMyAssignment Lambda — read Group + Profile, read/update Draw (reveal tracking)
const getMyAssignmentFn = asFn(backend.getMyAssignment);
groupTable.grantReadData(getMyAssignmentFn);
profileTable.grantReadData(getMyAssignmentFn);
drawTable.grantReadWriteData(getMyAssignmentFn);
getMyAssignmentFn.addEnvironment('GROUP_TABLE_NAME', groupTable.tableName);
getMyAssignmentFn.addEnvironment('DRAW_TABLE_NAME', drawTable.tableName);
getMyAssignmentFn.addEnvironment('PROFILE_TABLE_NAME', profileTable.tableName);

// 5. dropoutReassignment Lambda — read/write Group + Draw tables
const dropoutFn = asFn(backend.dropoutReassignment);
groupTable.grantReadWriteData(dropoutFn);
drawTable.grantReadWriteData(dropoutFn);
dropoutFn.addEnvironment('GROUP_TABLE_NAME', groupTable.tableName);
dropoutFn.addEnvironment('DRAW_TABLE_NAME', drawTable.tableName);

// 6. getRecipientWishlist Lambda — read-only Group, Draw, and Wishlist tables
const wishlistFn = asFn(backend.getRecipientWishlist);
groupTable.grantReadData(wishlistFn);
drawTable.grantReadData(wishlistFn);
wishlistTable.grantReadData(wishlistFn);
wishlistFn.addEnvironment('GROUP_TABLE_NAME', groupTable.tableName);
wishlistFn.addEnvironment('DRAW_TABLE_NAME', drawTable.tableName);
wishlistFn.addEnvironment('WISHLIST_TABLE_NAME', wishlistTable.tableName);

// 7. giftAssistant Lambda — least-privilege Bedrock InvokeModel permission for Amazon Nova
const giftAssistantFn = asFn(backend.giftAssistant);
giftAssistantFn.addToRolePolicy(
  new iam.PolicyStatement({
    actions: ['bedrock:InvokeModel'],
    resources: [
      'arn:aws:bedrock:*::foundation-model/amazon.nova-*',
      'arn:aws:bedrock:*:*:inference-profile/*.amazon.nova-*',
    ],
  })
);
