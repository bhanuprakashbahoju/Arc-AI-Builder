# Architecture Intelligence Platform

## Overview

This is an AI-powered Architecture Intelligence platform that allows users to visually model their system architecture as an interactive service graph and analyze it using AI. Users can create services (API, Worker, DB, Cache, Queue, External), connect them with edges representing communication patterns (sync/async), and run AI-powered analysis on their architecture. The UI follows a dark, minimal, high-end developer tooling aesthetic inspired by Railway.app, Linear.app, and Vercel dashboard.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend

- **Framework**: React with TypeScript, bundled by Vite
- **Routing**: Wouter (lightweight client-side router)
- **State Management**: TanStack React Query for server state, React's built-in state for local UI state
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives with Tailwind CSS
- **Graph Visualization**: @xyflow/react (React Flow) for the infinite canvas with zoom, pan, and interactive service nodes
- **Animations**: Framer Motion for panel transitions and node animations
- **Styling**: Tailwind CSS with CSS variables for theming. Dark mode is default and enforced. Custom service-type and status colors defined in CSS variables.
- **Path Aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`
- **Entry Point**: `client/src/main.tsx` renders `App.tsx`
- **Single Page**: Main page is `Home.tsx` which contains the full canvas view with sidebar

### Backend

- **Framework**: Express.js on Node.js with TypeScript
- **Runtime**: tsx for development, esbuild for production bundling
- **API Pattern**: RESTful JSON API under `/api/*` prefix
- **Route Contract**: Shared route definitions in `shared/routes.ts` using Zod schemas for input validation and response typing, consumed by both server routes and client hooks
- **AI Integration**: OpenAI SDK configured via Replit AI Integrations environment variables (`AI_INTEGRATIONS_OPENAI_API_KEY`, `AI_INTEGRATIONS_OPENAI_BASE_URL`) for architecture analysis
- **Dev Server**: Vite dev server runs as middleware in development (HMR via `server/vite.ts`)
- **Production**: Static files served from `dist/public` via `server/static.ts`

### API Endpoints

- `GET /api/services` — List services (optional `?environment=` filter)
- `POST /api/services` — Create a service
- `PATCH /api/services/:id` — Update a service
- `DELETE /api/services/:id` — Delete a service
- `GET /api/edges` — List edges (connections between services)
- `POST /api/edges` — Create an edge
- `DELETE /api/edges/:id` — Delete an edge
- `GET /api/analysis/latest` — Get latest AI analysis for an environment
- `POST /api/analysis/run` — Trigger AI analysis of the architecture

### Data Storage

- **Database**: PostgreSQL via `DATABASE_URL` environment variable
- **ORM**: Drizzle ORM with `drizzle-zod` for schema-to-Zod integration
- **Schema Location**: `shared/schema.ts` — defines `services`, `edges`, and `analysisResults` tables
- **Chat Models**: `shared/models/chat.ts` — defines `conversations` and `messages` tables for AI chat/voice features
- **Migrations**: Drizzle Kit with `drizzle-kit push` for schema sync (no migration files approach)
- **Storage Layer**: `server/storage.ts` implements `IStorage` interface with `DatabaseStorage` class using Drizzle queries

### Key Database Tables

1. **services** — id, name, type (API/Worker/DB/Cache/Queue/External), status (online/degraded/offline), metadata (JSON: rps, latency, cost, version, region), x/y position, environment
2. **edges** — id, sourceId, targetId, type (default/async), metadata (JSON: latency, traffic, errorRate)
3. **analysisResults** — id, content (markdown), timestamp, environment
4. **conversations** / **messages** — For AI chat integration

### Shared Code

The `shared/` directory contains code used by both client and server:
- `shared/schema.ts` — Database table definitions, Zod insert schemas, TypeScript types
- `shared/routes.ts` — API contract definitions with paths, methods, input schemas, and response schemas
- `shared/models/chat.ts` — Chat-related table definitions

### Replit Integrations

The project includes pre-built integration modules under `server/replit_integrations/` and `client/replit_integrations/`:
- **Chat** — Conversation and message management with OpenAI streaming
- **Audio** — Voice recording, playback, and speech-to-text/text-to-speech
- **Image** — Image generation via gpt-image-1
- **Batch** — Batch processing with rate limiting and retries

### Build Process

- **Dev**: `npm run dev` — runs tsx with Vite middleware for HMR
- **Build**: `npm run build` — Vite builds the client to `dist/public`, esbuild bundles the server to `dist/index.cjs`
- **Start**: `npm start` — runs the production bundle
- **DB Push**: `npm run db:push` — pushes schema to PostgreSQL

## External Dependencies

- **PostgreSQL** — Primary database, connected via `DATABASE_URL` environment variable, accessed through `pg` Pool and Drizzle ORM
- **OpenAI API** — Used for architecture analysis and chat features, configured via `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` (Replit AI Integrations proxy)
- **Google Fonts** — Inter, JetBrains Mono, DM Sans, Fira Code, Geist Mono font families loaded via CDN
- **React Flow (@xyflow/react)** — Graph visualization library for the interactive canvas
- **shadcn/ui + Radix UI** — Component library ecosystem for UI primitives
- **Framer Motion** — Animation library for smooth transitions
- **react-markdown** — Renders AI analysis results as formatted markdown