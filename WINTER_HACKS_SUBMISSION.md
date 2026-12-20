# Secret Kringle — AWS Winter Hacks Project Write-up

**Live application:** https://secret-kringle.amplify.app  
**GitHub repository:** https://github.com/Sheen11-ing/Secret-Kringle

## Overview
Secret Kringle is a festive, cloud-powered Secret Santa platform that helps friends, families, classmates, and teams organise a gift exchange online, even when participants are in different places.

## Problem
Traditional Secret Santa exchanges are often coordinated manually through chats, spreadsheets, and in-person name draws. Organisers may struggle to manage participants, keep assignments private, coordinate budgets, and collect gift preferences.

## Solution
Secret Kringle brings these steps into one web application. Organisers create a group, set a budget and exchange date, and invite participants with a code. Participants join, add wishlist ideas, and receive their own secret assignment after the draw. A festive Party Hub adds shared activities, while the Gift Assistant provides budget-aware curated gift recommendations.

## AWS Services and Architecture
The frontend is built with React and Vite and deployed using AWS Amplify Hosting. The backend is defined with AWS Amplify Gen 2 and uses:
- **Amazon Cognito** for email-based authentication.
- **AWS AppSync** for GraphQL API operations.
- **Amazon DynamoDB** for persistent application data.
- **AWS Lambda** for server-side workflows including group management, draw generation, private assignment retrieval, wishlist access, and participant dropout reassignment.

The Gift Assistant Lambda contains an Amazon Bedrock Converse API integration. However, the current repository configuration has the Bedrock feature flag disabled, so curated fallback recommendations are used. Live Bedrock inference is not claimed as verified.

## Key Features
- Email-based sign-up and sign-in
- Create and join Secret Santa groups using invite codes
- Group budgets, exchange dates, and participant exclusions
- Server-side Secret Santa draw and private assignment retrieval
- Personal wishlists
- Budget-aware curated gift recommendations
- Party Hub with potluck items, photo entries, media links, and anonymous messages
- Responsive, Christmas-inspired user interface

## Technology
React, Vite, JavaScript, AWS Amplify Gen 2, Amazon Cognito, AWS AppSync, Amazon DynamoDB, AWS Lambda, and AWS SDK for Amazon Bedrock Runtime.

## Project Links
- **Live demo:** https://secret-kringle.amplify.app
- **Source code:** https://github.com/Sheen11-ing/Secret-Kringle
