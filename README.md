# 🎄 Secret Kringle

<p align="center">
  <strong>Make holiday gifting magical — wherever your people are.</strong><br/>
  A festive, cloud-powered Secret Santa experience for creating groups, sharing wishlists, drawing secret assignments, and celebrating together.
</p>

<p align="center">
  <a href="https://secret-kringle.amplify.app"><strong>🌐 Live Website</strong></a>
  ·
  <a href="https://github.com/Sheen11-ing/Secret-Kringle"><strong>💻 Source Code</strong></a>
</p>

---

## ✨ What is Secret Kringle?

Secret Kringle brings the excitement of a Secret Santa exchange online. Friends, classmates, families, and teams can create a private gift-exchange group, invite people with a code, set a budget and exchange date, add wishlist ideas, and generate secret gift assignments.

It is designed to make organising a gift exchange simple while keeping each participant's assignment private. A festive interface and shared holiday activities make the experience feel like more than just a name-drawing tool.

## 🎁 Key Features

- **Account authentication** — sign up and sign in using email-based authentication.
- **Create a gift-exchange group** — set the group name, budget, exchange date, and description.
- **Invite and join** — participants can join a group using its invite code.
- **Secret Santa draw** — generate assignments for a group, with server-side handling of the draw.
- **Private assignments** — participants retrieve their own recipient rather than viewing the complete assignment map.
- **Wishlists** — save gift ideas and preferences to help the giver choose something thoughtful.
- **Gift Assistant** — receive budget-aware, interest-based curated gift recommendations. The current deployed configuration uses the curated fallback; live Amazon Bedrock generation is an optional integration and is not claimed as active.
- **Party Hub** — shared festive activities including potluck items, photo entries, media links, and anonymous messages.
- **Responsive festive experience** — a Christmas-inspired interface for desktop and mobile screens.

## ☁️ AWS Architecture

Secret Kringle uses AWS Amplify Gen 2 to define and connect its cloud backend.

| AWS service | How it is used |
|---|---|
| **AWS Amplify Hosting** | Hosts the deployed React web application. |
| **AWS Amplify Gen 2** | Defines and deploys the backend resources from TypeScript. |
| **Amazon Cognito** | Email-based user authentication. |
| **AWS AppSync** | GraphQL API for application data and custom operations. |
| **Amazon DynamoDB** | Stores profiles, groups, wishlists, party-hub data, and server-side draw data. |
| **AWS Lambda** | Handles group operations, draw generation, assignment retrieval, wishlist access, dropout reassignment, and gift recommendations. |
| **Amazon Bedrock (integration in code)** | A Converse API integration is present in the Gift Assistant Lambda. Its feature flag is currently disabled in the repository configuration, so the app uses curated fallback recommendations unless Bedrock is explicitly enabled and verified in the deployed environment. |

### High-level request flow

```mermaid
flowchart TD
    U[Participant] --> WEB[React + Vite web app]
    WEB --> AUTH[Amazon Cognito]
    WEB --> API[AWS AppSync GraphQL API]
    API --> FN[AWS Lambda functions]
    FN --> DB[(Amazon DynamoDB)]
    FN -. optional, feature-flagged .-> BR[Amazon Bedrock]
    HOST[AWS Amplify Hosting] --> WEB
```

### Privacy and backend design

- The complete Secret Santa assignment map is stored in a separate server-side DynamoDB table and is not exposed as a normal GraphQL model.
- Group reads and mutations are routed through backend functions that can enforce caller membership and organizer checks.
- User profile and wishlist records use owner-based authorization.
- The Gift Assistant response identifies whether recommendations are live or fallback data, rather than presenting fallback content as generated AI output.

## 🧰 Technology Stack

**Frontend**
- React
- Vite
- React Router
- Lucide React
- AWS Amplify JavaScript libraries

**Backend and cloud**
- AWS Amplify Gen 2
- Amazon Cognito
- AWS AppSync
- Amazon DynamoDB
- AWS Lambda
- Amazon Bedrock Runtime SDK integration

## 🚀 Run Locally

### Prerequisites

- Node.js 18 or newer
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Sheen11-ing/Secret-Kringle.git
cd Secret-Kringle
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the frontend development server

```bash
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

> **Note:** The deployed AWS backend is configured through Amplify-generated outputs. A local frontend run without the corresponding backend outputs will not automatically connect to the deployed backend. To develop against an AWS backend, configure AWS credentials and use the Amplify Gen 2 sandbox/development workflow for your environment.

### 4. Create a production build

```bash
npm run build
npm run preview
```

## 📁 Project Structure

```text
Secret-Kringle/
├── amplify/
│   ├── auth/             # Cognito authentication configuration
│   ├── data/             # AppSync data schema and authorization
│   ├── functions/        # Lambda function definitions and handlers
│   └── backend.ts        # Backend resource wiring and permissions
├── src/
│   ├── components/       # Reusable UI components
│   ├── config/           # Frontend configuration
│   ├── context/          # React context/state
│   ├── layouts/          # Application layouts
│   ├── pages/            # Application screens
│   ├── services/         # Auth, data, wishlist and gift services
│   ├── App.jsx
│   └── main.jsx
├── amplify.yml           # Amplify build and deployment configuration
├── package.json
└── vite.config.js
```

## 🔗 Project Links

- **Live application:** https://secret-kringle.amplify.app
- **GitHub repository:** https://github.com/Sheen11-ing/Secret-Kringle

## 🏁 Built for AWS Winter Hacks

Secret Kringle explores how managed AWS services can support a real-time, multi-user festive experience — combining authentication, serverless business logic, managed data storage, and a responsive React interface.

---

*Made to make giving feel a little more magical. 🎅*
