# Inngest Practice

A progressive learning repository for [Inngest](https://www.inngest.com/) — the background job and workflow orchestration platform — with a full-stack Q&A application ("ASK") built as a capstone project.

---

## Table of Contents

- [1. Overview](#1-overview)
- [2. Architecture](#2-architecture)
- [3. Learning Progression (Chapters 1–4)](#3-learning-progression-chapters-1-4)
- [4. Practice Project: ASK](#4-practice-project-ask)
- [5. Tech Stack](#5-tech-stack)
- [6. Getting Started](#6-getting-started)
- [7. Project Structure](#7-project-structure)
- [8. Features](#8-features)
- [9. Inngest Workflows](#9-inngest-workflows)
- [10. API Reference](#10-api-reference)
- [11. Environment Variables](#11-environment-variables)
- [12. License](#12-license)

---

## 1. Overview

This repository demonstrates **Inngest** as a background job engine, progressing from fundamentals to a production-grade application. It is organized into tutorial-style chapters followed by a complete Q&A platform.

### What is Inngest?

Inngest is an event-driven workflow orchestration platform that lets you run background jobs, scheduled tasks, and multi-step workflows without managing queues or infrastructure. It integrates with any web framework (Express, Next.js, etc.) and supports step-based workflows with automatic retries, observability, and a free dev server.

---

## 2. Architecture

```
┌─────────────────────────────────────────────────────┐
│                   User Requests                       │
│  (Browser / cURL / API Clients)                      │
└──────────┬──────────────────────────┬──────────────┘
           │                          │
           ▼                          ▼
┌──────────────────────┐   ┌──────────────────────┐
│   Express Server     │   │   Next.js App Router │
│   (Chapters 1–4)     │   │  (Practice Project)  │
└──────────┬───────────┘   └──────────┬───────────┘
           │                          │
           │  Send Inngest Events     │
           ▼                          ▼
┌──────────────────────────────────────────────────────┐
│                    Inngest Platform                   │
│  ┌─────────────┐  ┌─────────────┐  ┌──────────────┐ │
│  │ Event       │  │ Step-based  │  │ Cron/Schedule│ │
│  │ Triggers    │  │ Workflows   │  │ Triggers     │ │
│  └─────────────┘  └─────────────┘  └──────────────┘ │
│  ┌─────────────┐  ┌─────────────┐  ┌──────────────┐ │
│  │ Fan-out     │  │ AI Pipeline │  │ Email/SMS    │ │
│  │ Patterns    │  │ (Groq/LLM)  │  │ Notifications│ │
│  └─────────────┘  └─────────────┘  └──────────────┘ │
└──────────────────────────────────────────────────────┘
           │
           ▼
┌──────────────────────┐   ┌──────────────────────┐
│   PostgreSQL         │   │   Upstash Redis      │
│   (Prisma ORM)       │   │   (Rate Limiting)    │
├──────────────────────┤   ├──────────────────────┤
│   Cloudinary         │   │   Resend             │
│   (Image Uploads)    │   │   (Email Service)    │
└──────────────────────┘   └──────────────────────┘
```

---

## 3. Learning Progression (Chapters 1–4)

### Chapter 1 — Hello Inngest

**Location:** `01-chapter/`

Fundamentals of Inngest:
- Creating an Inngest client
- Defining a function with event triggers
- Step-based workflows with simulated delays
- Multi-step functions (DB call → LLM call → email)

```ts
// Example: multi-step workflow
const multiStepFunction = inngest.createFunction(
  { id: "multi-step" },
  { event: "app/multi.step" },
  async ({ step }) => {
    const dbData = await step.run("db-call", async () => { /* ... */ });
    const llmResult = await step.run("llm-call", async () => { /* ... */ });
    await step.run("send-email", async () => { /* ... */ });
  }
);
```

### Chapter 2 — Express + Inngest

**Location:** `02-chapter/`

Integrating Inngest with an Express.js server:
- Serving the Inngest endpoint on an Express route
- Triggering functions via HTTP endpoints
- Fire-and-forget event sending

**Endpoints:**
- `POST /test` — triggers a hello function
- `POST /test-multi` — triggers a multi-step summary function

### Chapter 3 — Best Practices & Fan-Out

**Location:** `03-chapter/`

Event-driven fan-out pattern with a user signup system:
- Single event (`user/signup.completed`) triggers **three parallel functions**
- Demonstrates Inngest's event fan-out capability
- Simulates: welcome email, user preferences setup, analytics tracking

**Endpoint:** `POST /api/signup`

### Chapter 4 — Cron Jobs

**Location:** `04-chapter/`

Scheduled workflows using Inngest's cron triggers:
- `dailySalesReport` — every minute (simulated daily report)
- `abandonedCartRecovery` — every minute (simulated cart recovery)

```ts
const cronFunction = inngest.createFunction(
  { id: "daily-sales-report" },
  { cron: "*/1 * * * *" },
  async ({ step }) => { /* ... */ }
);
```

---

## 4. Practice Project: ASK

**Location:** `practice-project/`

A full-stack **Q&A platform** (Stack Overflow-style) powered by Inngest for all background workflows.

### Core Features

- **Ask & Answer Questions** — Markdown support, tag system (max 5 tags)
- **AI-Powered Answers** — Groq AI (LLaMA 3.3 70B) generates answers automatically
- **Voting System** — Upvote/downvote questions and answers
- **Accept Answers** — Question authors can accept answers (+15 rep)
- **Email Notifications** — Welcome emails, answer notifications, acceptance notifications via Resend
- **User Authentication** — Email/password, Google OAuth, GitHub OAuth via Better-Auth
- **Full-Text Search** — Search across question titles and bodies
- **Rate Limiting** — Upstash Ratelimit (10 req / 10s window)
- **Image Uploads** — Cloudinary integration
- **Responsive UI** — Tailwind CSS v4, shadcn/ui components

### Inngest Workflows in ASK

| Event | Trigger | Workflow |
|-------|---------|----------|
| `user/auth.signup` | User registration | Send welcome email |
| `user/auth.signin` | User login | Send welcome-back email |
| `question.created` | New question posted | 1. Generate AI tags, 2. Generate AI answer via Groq, 3. Save to DB, 4. Send notification |
| `answer.created` | New human answer | Send email notification to question author |
| `answer.accepted` | Answer accepted | Send congratulations email to answer author |

---

## 5. Tech Stack

| Category | Technology |
|----------|-----------|
| **Runtime** | Node.js ≥22 |
| **Framework (Chapters)** | Express.js v5 |
| **Framework (Project)** | Next.js 16 (App Router) + React 19 |
| **Background Jobs** | Inngest v4 |
| **Language** | TypeScript |
| **Database** | PostgreSQL + Prisma ORM v7 |
| **Authentication** | Better-Auth v1 (email/password, Google, GitHub) |
| **AI** | Groq API (LLaMA 3.3 70B) |
| **Email** | Resend |
| **File Storage** | Cloudinary |
| **Redis** | Upstash Redis + Ratelimit |
| **Styling** | Tailwind CSS v4 + shadcn/ui |
| **State Management** | TanStack React Query v5 |
| **Validation** | Zod v4 + React Hook Form |
| **Markdown** | react-markdown + remark-gfm + react-syntax-highlighter |
| **Notifications** | sonner (toast) |

---

## 6. Getting Started

### Prerequisites

- Node.js ≥22
- PostgreSQL database
- Upstash Redis instance
- Cloudinary account
- Groq API key
- Resend API key

### Quick Start (Practice Project)

```bash
# 1. Navigate to the project
cd practice-project

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env  # (create from env vars listed below)

# 4. Run database migrations
npx prisma migrate deploy

# 5. Start the dev server
npm run dev

# 6. In a separate terminal, start the Inngest Dev Server
npm run inngest
```

### Running Individual Chapters

```bash
cd 01-chapter   # or 02-chapter, 03-chapter, 04-chapter
npm install
npm run dev     # starts the server
npm run inngest # starts the Inngest Dev Server
```

---

## 7. Project Structure

```
inngest-practice/
├── 01-chapter/                    # Hello Inngest
│   └── src/index.ts               # Basic + multi-step functions
├── 02-chapter/                    # Express + Inngest
│   ├── src/index.ts               # Express server with Inngest
│   └── src/inngest/
│       ├── client.ts              # Inngest client
│       └── functions.ts           # Hello & summary functions
├── 03-chapter/                    # Fan-out pattern
│   ├── src/index.ts               # Signup endpoint
│   └── src/inngest/
│       ├── client.ts
│       └── functions/user-auth.ts # 3 parallel functions
├── 04-chapter/                    # Cron jobs
│   └── src/inngest/
│       └── functions/scheduled.ts # Cron-triggered functions
├── practice-project/              # Full Q&A application
│   ├── prisma/schema.prisma       # Database schema (7 models)
│   ├── src/
│   │   ├── app/                   # Next.js App Router
│   │   │   ├── (auth)/            # Sign-in / Sign-up pages
│   │   │   ├── (main)/            # Questions, profile pages
│   │   │   └── api/               # API routes
│   │   ├── components/            # React components
│   │   ├── inngest/functions/     # Inngest workflows
│   │   └── lib/                   # Auth, DB, services, queries, mutations
│   └── proxy.ts                   # Route protection middleware
└── README.md
```

---

## 8. Features

### Q&A Platform (practice-project)

| Feature | Details |
|---------|---------|
| **Questions** | Create, edit, soft-delete; Markdown body; tags (up to 5); image uploads; AI-generated tags |
| **AI Answers** | Automatic AI answer generation via Groq (LLaMA 3.3 70B) on question creation |
| **Human Answers** | Post, edit (owner only), soft-delete; AI answers cannot be edited |
| **Voting** | Upvote/downvote on questions and answers |
| **Accept Answers** | Question author can accept an answer; +15 reputation for answerer |
| **Search** | Full-text search across titles and bodies |
| **Filtering** | All / Unanswered / AI Answered |
| **Sorting** | Newest / Votes / Popular |
| **Pagination** | Paginated question and answer lists |
| **Similar Questions** | Suggested questions based on shared tags |
| **User Profiles** | Profile page with stats, questions, and answers |
| **Auth** | Email/password + OAuth (Google, GitHub) |
| **Email** | Welcome emails, answer notifications, acceptance notifications |
| **Rate Limiting** | 10 requests per 10 seconds per user |
| **Responsive** | Mobile-friendly with hamburger menu |

---

## 9. Inngest Workflows

### Chapter Workflows

```
01-chapter:
  app/hello.started → 5s sleep → "Hello from Inngest!"
  app/multi.step    → DB call (1s) → LLM call (2s) → Send email (1s)

02-chapter:
  POST /test        → sends "test/hello.world" → hello function
  POST /test-multi  → sends "test/multi.step"  → summary function

03-chapter:
  POST /api/signup  → sends "user/signup.completed"
    ├── welcomeEmail            (parallel)
    ├── setupUserPreferences    (parallel)
    └── trackSignupAnalytics    (parallel)

04-chapter:
  cron: "* * * * *" → dailySalesReport       (every minute)
  cron: "* * * * *" → abandonedCartRecovery  (every minute)
```

### Practice Project Workflows

```
User Signs Up         → event: user/auth.signup     → sendWelcomeEmailSignUp
User Signs In         → event: user/auth.signin     → sendWelcomeEmailSignIn
User Creates Question → event: question.created     → sendGenerateAiAnswer
                                                      1. Generate tags (Groq)
                                                      2. Generate answer (Groq)
                                                      3. Save to DB
                                                      4. Invoke notification
User Posts Answer     → event: answer.created       → sendAnswerNotification
User Accepts Answer   → event: answer.accepted      → sendAnswerAcceptNotification
```

---

## 10. API Reference

### Practice Project API Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `GET` | `/api/questions` | List questions (paginated, filterable, sortable) | No |
| `POST` | `/api/questions` | Create a new question | Yes |
| `GET` | `/api/questions/:slug` | Get question detail with answers | No |
| `PATCH` | `/api/questions/:slug` | Edit question | Yes (owner) |
| `DELETE` | `/api/questions/:slug` | Soft-delete question | Yes (owner) |
| `GET` | `/api/answers` | List answers (by question or author) | No |
| `POST` | `/api/answers` | Create answer | Yes |
| `GET` | `/api/answers/:slug` | Get answer detail | No |
| `PATCH` | `/api/answers/:slug` | Edit answer (not AI-generated) | Yes (owner) |
| `DELETE` | `/api/answers/:slug` | Delete answer | Yes (owner) |
| `POST` | `/api/answers/:slug/vote` | Vote on answer (up/down) | Yes |
| `GET` | `/api/tags` | List tags (searchable) | No |
| `GET` | `/api/search` | Full-text search questions | No |
| `GET` | `/api/images` | List question images | No |
| `GET` | `/api/images/:publicId` | Get image metadata | No |
| `POST` | `/api/uploads` | Upload image to Cloudinary | Yes |
| `GET` | `/api/users/:slug` | Get user profile with stats | No |
| `GET` | `/api/inngest` | Inngest serve endpoint | No |
| `ALL` | `/api/auth/*` | Better-auth endpoints | Varies |

### Chapter API Endpoints

| Chapter | Method | Path | Description |
|---------|--------|------|-------------|
| 2 | `POST` | `/test` | Trigger hello function |
| 2 | `POST` | `/test-multi` | Trigger multi-step function |
| 3 | `POST` | `/api/signup` | Signup → triggers fan-out |

---

## 11. Environment Variables

### Practice Project

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/ask

# Better-Auth
BETTER_AUTH_SECRET=your-secret
BETTER_AUTH_URL=http://localhost:3000

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud
CLOUDINARY_API_KEY=your-key
CLOUDINARY_API_SECRET=your-secret

# Upstash Redis
UPSTASH_REDIS_URL=your-url
UPSTASH_REDIS_TOKEN=your-token

# Resend (Email)
RESEND_API_KEY=your-key

# Groq (AI)
GROQ_API_KEY=your-key

# Optional OAuth
GOOGLE_CLIENT_ID=your-id
GOOGLE_CLIENT_SECRET=your-secret
GITHUB_CLIENT_ID=your-id
GITHUB_CLIENT_SECRET=your-secret
```

### Chapters 1–4

```env
# Required for all chapters
INNGEST_EVENT_KEY=your-key
INNGEST_SIGNING_KEY=your-key
INNGEST_APP_URL=http://localhost:4000
```

---

## 12. License

MIT
