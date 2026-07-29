# Raggy

Turn your documents into an AI chatbot. Raggy lets you upload your knowledge base, connect an LLM, and embed a grounded AI assistant on your site in minutes. It answers **only** from your content — no hallucinations.

Built with Next.js 16, React 19, Prisma 7, NextAuth v5, and Google Gemini.

---

## ✨ Features

- **RAG Pipeline** — Upload documents, auto-chunk them, generate embeddings, and retrieve relevant context with cosine-similarity search before answering.
- **Knowledge Processing** — Supports `.txt`, `.md`, `.json`, `.csv`, `.html`, and `.docx` with a zero-dependency text extractor. Documents move through staged processing: *Parsing → Embedding → Indexing → Ready*.
- **Chatbot Builder** — Create chatbots with custom system prompts, response tone, max tokens, confidence thresholds, fallback behavior, language, and timezone.
- **Embeddable Widget** — Drop a single `<script>` tag on any site to launch a floating chat widget. Configurable theme, position, welcome message, and rate limits.
- **Playground** — Test your chatbots in-app before deploying.
- **Conversations** — Full conversation history with message sources, feedback ratings, resolution/escalation tracking, and latency stats.
- **Dashboard** — Overview stats, analytics, team management, billing, model selection, deployments, and settings.
- **Auth** — NextAuth v5 with Google OAuth + Credentials (bcrypt). Guest login mode for demos.
- **Multi-Workspace** — Workspace-scoped chatbots, API keys, deployments, and team members with roles.
- **API** — RESTful API routes for chatbots, knowledge, conversations, deployments, team, billing, and public widget chat.

---

## 🏗️ Architecture

```
┌─────────────┐    ┌──────────────────┐    ┌─────────────────┐
│  Document   │───▶│  Text Extractor  │───▶│   Chunker       │
│  Upload     │    │ (txt/md/docx/…)  │    │ 1000 chars/100  │
└─────────────┘    └──────────────────┘    │ overlap         │
                                            └────────┬────────┘
                                                     │
                                           ┌─────────▼─────────┐
                                           │  Gemini Embeddings │
                                           │ text-embedding-004 │
                                           └─────────┬─────────┘
                                                     │
                                           ┌─────────▼─────────┐
                                           │  SQLite + Prisma   │
                                           │ KnowledgeChunk     │
                                           └─────────┬─────────┘
                                                     │
  User query ───────────────────────────────▶ cosineSimilarity()
                                                     │
                                           ┌─────────▼─────────┐
                                           │  Gemini Chat       │
                                           │  (context-grounded) │
                                           └─────────┬─────────┘
                                                     │
                                              Answer + Sources
```

### Tech Stack

| Layer        | Technology                                      |
| ------------ | ----------------------------------------------- |
| Framework    | Next.js 16 (App Router)                         |
| UI           | React 19, Tailwind CSS 4, shadcn/ui, Base UI    |
| Database     | SQLite via libSQL + Prisma 7 (driver adapter)   |
| Auth         | NextAuth v5 (Google OAuth + Credentials)        |
| AI           | Google Gemini (`gemini-2.0-flash`, `text-embedding-004`) |
| Language     | TypeScript 5.7                                  |
| Package Mgr  | pnpm                                            |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- pnpm (`npm i -g pnpm`)
- A Google Gemini API key ([get one here](https://aistudio.google.com/apikey))

### Installation

```bash
# 1. Clone the repo
git clone https://github.com/sat-yam09/raggy.git
cd raggy

# 2. Install dependencies
pnpm install

# 3. Set up environment variables
cp .env.example .env.local
# Edit .env.local — at minimum set GEMINI_API_KEY and AUTH_SECRET

# 4. Generate Prisma client & run migrations
pnpm prisma generate
pnpm prisma migrate dev

# 5. Start the dev server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment Variables

| Variable              | Required | Description                                      |
| --------------------- | -------- | ------------------------------------------------ |
| `DATABASE_URL`        | No       | SQLite path (default: `file:./dev.db`)           |
| `AUTH_SECRET`         | Yes      | NextAuth secret — generate with `openssl rand -base64 32` |
| `SECRET_KEY`          | Yes      | Internal token signing key                       |
| `GUEST_PASSWORD`      | Yes      | Password for guest/demo login                    |
| `GEMINI_API_KEY`      | Yes      | Google Gemini API key (starts with `AIza...`)    |
| `AUTH_GOOGLE_ID`      | No       | Google OAuth client ID                           |
| `AUTH_GOOGLE_SECRET`  | No       | Google OAuth client secret                       |

---

## 📁 Project Structure

```
raggy/
├── app/
│   ├── api/                 # API routes (chat, chatbots, knowledge, etc.)
│   ├── dashboard/           # Authenticated dashboard pages
│   │   ├── chatbots/        # Chatbot CRUD + 3-step creation wizard
│   │   ├── knowledge/       # Document upload & management
│   │   ├── conversations/   # Conversation history viewer
│   │   ├── playground/      # Live chat testing
│   │   ├── deploy/          # Deployment management
│   │   ├── widget/          # Widget configuration
│   │   ├── analytics/       # Usage analytics
│   │   ├── billing/         # Billing plans
│   │   ├── team/            # Team members & roles
│   │   ├── models/          # Model selection
│   │   └── settings/        # Workspace settings
│   ├── login/ signup/       # Auth pages
│   └── onboarding/          # New user onboarding
├── components/
│   ├── ui/                  # shadcn/ui primitives (button, card, dialog…)
│   ├── dashboard/           # Dashboard-specific components
│   ├── marketing/           # Landing page (hero, features, pricing)
│   └── auth/                # Auth shell & Google icon
├── lib/
│   ├── db.ts                # Prisma client (libSQL adapter)
│   ├── llm.ts               # Gemini embedding & chat wrappers
│   ├── rag.ts               # RAG search + chat orchestration
│   ├── knowledge-processor.ts  # Document chunking & embedding pipeline
│   ├── text-extractor.ts    # Multi-format text extraction
│   ├── api/helpers.ts       # API auth & response helpers
│   └── auth/auth.ts         # NextAuth configuration
├── prisma/
│   ├── schema.prisma        # Database schema
│   └── migrations/          # SQL migrations
├── public/
│   └── embed.js             # Embeddable chat widget script
├── middleware.ts            # Guest session route protection
└── prisma.config.ts         # Prisma configuration
```

---

## 🧠 How RAG Works

1. **Upload** — A document is uploaded and raw text is extracted (no OCR, no heavy binaries).
2. **Chunk** — Text is split into ~1000-character chunks with 100-character overlap.
3. **Embed** — Each chunk is embedded via Gemini's `text-embedding-004` model (768-dim vectors).
4. **Store** — Chunks + embeddings are stored in SQLite as JSON strings.
5. **Query** — On a user question, the query is embedded and compared against all chunks using cosine similarity. Top-K chunks above a minimum score (0.25) are selected.
6. **Answer** — Retrieved chunks are injected as context into the Gemini chat prompt, producing a grounded answer with source citations.

An in-memory embedding cache avoids repeated `JSON.parse` on hot queries.

---

## 📦 Embedding the Widget

Add this snippet to any website:

```html
<script
  src="https://your-domain.com/embed.js"
  data-chatbot-id="YOUR_CHATBOT_ID"
  async
></script>
```

The widget auto-fetches its configuration (theme, welcome message, bot name) from the `/api/public/widget/:id` endpoint and opens a floating chat panel.

---

## 🛠️ Scripts

| Command           | Description                    |
| ----------------- | ------------------------------ |
| `pnpm dev`        | Start dev server               |
| `pnpm build`      | Production build               |
| `pnpm start`      | Start production server        |
| `pnpm lint`       | Run ESLint                     |
| `pnpm prisma generate`  | Regenerate Prisma client |
| `pnpm prisma migrate dev` | Run migrations         |
| `pnpm prisma studio`    | Open Prisma Studio       |

---

## 📊 Database Schema

Core models: `User`, `Workspace`, `WorkspaceMember`, `Chatbot`, `KnowledgeDocument`, `KnowledgeChunk`, `Conversation`, `ConversationMessage`, `Widget`, `Deployment`, `ApiKey`.

See [`prisma/schema.prisma`](prisma/schema.prisma) for the full schema.

---

## 📝 License

Private project.