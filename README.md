# HelpCircle

**Small help. Real impact.**

## Problem

People often need small amounts of help — understanding a Python concept, setting up Git, borrowing a calculator before an exam, getting a hand moving a box — but they don't know who to ask. These needs are too small for professional services and too easy to just... not ask about, so they go unmet even inside communities full of people who could help in five minutes.

## Solution

HelpCircle is a community help platform where anyone can post a small request and anyone nearby can offer to help. It's built around one loop: **Ask → Connect → Help → Give Back**. A student stuck on recursion the night before an exam, someone giving away old textbooks, a neighbor who needs a package carried upstairs — HelpCircle gives all of these a shared, lightweight home instead of scattered group chats and lost opportunities to help.

## Key Features

- **Post a request** in under a minute — description, category, urgency, and when help is needed
- **Community feed** with search, category/status filters, and sort by newest or urgency
- **Offer → Accept → Resolve** flow so it's always clear who's helping and whether a request is still open
- **AI-assisted categorization** — Gemini reads a new request and suggests a category, tags, urgency, and relevant skills, with a rule-based fallback if the AI is unavailable
- **AI-suggested helpers** — simple skill-overlap matching surfaces community members whose listed skills fit the request
- **"Make my request clearer" ✨** — Gemini can rewrite a vague request into something more specific; the user chooses whether to accept it
- **Personal dashboard** — requests posted, resolved, help given, and a lightweight community-impact score
- **Helper profiles** with editable skill tags
- **Demo mode** — one click loads seeded users and requests so anyone can explore the whole product without creating an account

## AI Integration

HelpCircle calls the Gemini API from the **backend only** — the API key never reaches the browser. Three things use it:

1. **Categorization** (`POST /api/ai/categorize`) — turns a free-text request into structured `{ category, tags, urgency, suggestedSkills }`, used automatically when a request is created.
2. **Request improvement** (`POST /api/ai/improve-request`) — rewrites vague requests into clearer ones; entirely optional and user-approved.
3. **Matching** (`POST /api/ai/match`) — not an AI call itself; it's a simple, transparent skill-overlap scorer over the tags/skills Gemini already extracted, so it stays fast and predictable.

The AI is scoped narrowly: **it classifies and matches, it never judges a person's trustworthiness, safety, or identity.** If Gemini is missing, slow, or errors out, `server/services/aiService.js` falls back to a deterministic keyword classifier so the app keeps working and never crashes or leaks a raw API error to the user.

## Tech Stack

| Layer    | Tech                                                                             |
| -------- | -------------------------------------------------------------------------------- |
| Frontend | React, Vite, TypeScript, Tailwind CSS, React Router, Lucide React, Framer Motion |
| Backend  | Node.js, Express.js                                                              |
| Database | MongoDB, Mongoose                                                                |
| AI       | Google Gemini API (`gemini-1.5-flash`)                                           |
| Auth     | JWT + bcrypt (optional — a demo-user flow also works without an account)         |

## Architecture

```text
React Frontend (Vite, :5173)
        ↓  fetch("/api/...")
Express Backend (:5000)
        ↓
   ┌────┴────┐
MongoDB      Gemini API
(Mongoose)   (server-side only, key in .env)
        ↓
Structured JSON response
        ↓
React UI (feed, request details, dashboard)
```

```text
helpcircle/
├── client/                # React + Vite + TS frontend
│   └── src/
│       ├── components/    # Navbar, Footer, RequestCard, Badges, States
│       ├── pages/         # Landing, Community, CreateRequest, RequestDetails,
│       │                  # Dashboard, Profile, Auth, NotFound
│       ├── layouts/        # MainLayout (navbar + footer wrapper)
│       ├── services/       # api.ts — thin fetch wrapper
│       ├── hooks/          # useCurrentUser, useToast
│       ├── types/          # shared TS interfaces
│       └── utils/          # badge styles, category icons, timeAgo
│
├── server/                # Node + Express backend
│   ├── controllers/       # authController, requestController, userController, aiController
│   ├── routes/            # authRoutes, requestRoutes, userRoutes, aiRoutes
│   ├── models/             # User.js, Request.js (Mongoose schemas)
│   ├── services/           # aiService.js — Gemini calls + fallback logic
│   ├── middleware/         # auth.js — JWT attach/require
│   ├── utils/               # seedDemo.js — demo data seeder
│   └── server.js
│
├── .env.example
├── .gitignore
└── README.md
```

## Installation

From the project root:

```bash
npm run install:all
```

This installs both `server/` and `client/` dependencies. (Equivalent to running `npm install` in each folder separately.)

## Environment Variables

Copy the example file and fill in your own values:

```bash
cp .env.example server/.env
```

```env
PORT=5001
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
JWT_SECRET=change_this_to_a_long_random_string
CLIENT_URL=http://localhost:5173
```

- **MONGODB_URI** — a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster works well, or a local `mongodb://localhost:27017/helpcircle`.
- **GEMINI_API_KEY** — get one from [Google AI Studio](https://aistudio.google.com/app/apikey). The app runs fine without it (AI features fall back to the built-in keyword classifier), but for the full demo effect, add it.
- **JWT_SECRET** — any long random string; used to sign login tokens.

The server never commits `.env` (see `.gitignore`) and never sends the Gemini key to the browser.

## MongoDB Setup

1. Create a free cluster at MongoDB Atlas (or run MongoDB locally).
2. Create a database user and allow network access from your IP (or `0.0.0.0/0` for a hackathon demo).
3. Copy the connection string into `MONGODB_URI` in `server/.env`.

## Gemini API Setup

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey) and generate an API key.
2. Paste it into `GEMINI_API_KEY` in `server/.env`.
3. No further setup needed — `server/services/aiService.js` calls `gemini-1.5-flash` directly over HTTPS.

## Running Locally

**1. Seed demo data** (recommended before your first run, so the feed isn't empty):

```bash
cd server
npm run seed
```

**2. Start the backend:**

```bash
npm run dev --prefix server
# → http://localhost:5000
```

**3. Start the frontend** (in a second terminal):

```bash
npm run dev --prefix client
# → http://localhost:5173
```

Vite proxies `/api/*` requests to the Express server automatically (see `client/vite.config.ts`), so just open `http://localhost:5173`.

## Demo Credentials

No login is required — click **"Try Demo"** on the landing page (or on the login screen) to instantly become the seeded demo user **Alice**, with sample requests and helpers already in place. To create a real account instead, use the **Log In / Register** page.

## Core Demo Flow (what to click, in order)

1. Landing page → **Try Demo**
2. Community Feed → open any request (e.g. "Need help with Python recursion")
3. Request Details → **🙋 I Can Help**
4. (As the requester) accept a helper from the "People who offered to help" list
5. Mark the request **Resolved**
6. Dashboard → see the updated stats

Also works: **Create Request** → AI categorizes it automatically → it appears in the feed → suggested helpers show up on its details page.

## Future Scope

- Campus-wide communities and cross-community discovery
- Verified helpers and lightweight reputation/trust signals
- Real notifications (email/push) when someone offers help or is accepted
- Deeper skill-based matching (weighted, learned from resolved requests)
- NGO / community-organization partnerships for larger resource sharing
- Richer accessibility support (screen-reader passes, larger touch targets, high-contrast mode)

## Why HelpCircle?

Many community problems are too small for professional services but too important to ignore. HelpCircle creates a simple bridge between people who need small amounts of help and people willing to provide it.
