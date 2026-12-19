# 🎄 Secret Kringle

**Secret Santa, Sorted — Bringing Christmas Closer, No Matter the Distance.**

Secret Kringle is an AWS-powered Christmas celebration and Secret Santa platform. Groups create events, invite participants, and draw gift assignments, even when everyone is far apart.

## Features

- Create and manage Secret Santa groups
- Invite participants and run a random draw where nobody gets themselves
- Wishlists and gift assignments
- Responsive UI that works on mobile, tablet and desktop

## Tech Stack

- **Frontend:** React + Vite
- **Backend:** AWS Amplify Gen 2
- **Hosting:** AWS Amplify Hosting

## Repository Structure

- `src/` — Frontend React app (UI, routing, components, mock service layer)
- `amplify/` — Backend infrastructure, managed separately by the backend developer

## Prerequisites

- Node.js 18 or newer
- npm

## Running the Frontend Locally

```bash
git clone https://github.com/Sheen11-ing/Secret-Kringle.git
cd Secret-Kringle
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Build for Production

```bash
npm run build
npm run preview
```

## Team

- Frontend: Sheen11-ing
- Backend: (add name)

## License

(Add a license, e.g. MIT)
