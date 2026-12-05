<div align="center">

# CUNY Collective

**One university. Twenty-five campuses. Collective intelligence.**

A map-based knowledge network where CUNY students pin, share and discover class notes, events, opportunities and community resources, tied to the places where they happen.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)
![MapLibre](https://img.shields.io/badge/MapLibre_GL-5-396CB2?logo=maplibre&logoColor=white)
![Ollama](https://img.shields.io/badge/Ollama-Llama_3.2-000000?logo=ollama&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

*Theme: Student Community & Digital Access*

</div>

---

## Table of Contents

- [Overview](#overview)
- [Why We Built It](#why-we-built-it)
- [Goals](#goals)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Security and Privacy](#security-and-privacy)
- [Roadmap](#roadmap)
- [Contributors](#contributors)
- [License](#license)

---

## Overview

CUNY is one of the largest urban university systems in the United States, with 25 campuses across New York City's five boroughs. Students often take the same courses at different campuses, attend events across the city and face the same challenges, yet most of what they learn and find stays in group chats, personal drives or their own heads.

CUNY Collective is a shared digital campus for the whole university. Students drop **pins** on an interactive map of all 25 CUNY campuses. Each pin can hold notes, files, links, images, audio, video and YouTube embeds. Students keep a pin private or share it with the CUNY community. Where many pins gather in one place, the map groups them into **Super Pins** (hotspots), and a locally run AI model summarizes what the community has contributed there.

All of the content comes from students. Each contribution makes the platform more useful to the next student, so it improves as the community grows.

---

## Why We Built It

### The pivot from HomeENV

The project began as **HomeENV**, an AI-assisted map for finding affordable student housing in NYC. Prototyping it exposed a hard limit: **the product could only be as good as the housing data available to it.** An AI layer and an interactive map could not make up for a limited and unreliable supply of affordable listings, and the result risked being just another real-estate search engine that left the underlying problem unsolved.

We kept the infrastructure that worked (the map, the campus locations, authentication, search and the AI integration) and changed what feeds it. **Students now generate the data, so the platform no longer depends on outside data sources.** Housing is still part of the platform, as one of several community resource categories.

### Problmes we're addressing

- **Knowledge is fragmented.** Notes, study guides and tips for a course sit with individual students and rarely reach classmates in other sections, let alone other campuses.
- **Opportunities are hard to find.** Events, jobs, internships and campus resources are spread across department sites, flyers and social media.
- **The 25 campuses are disconnected.** Students at different CUNY schools share a university but have few shared spaces to collaborate.
- **Students use too many separate tools.** Notes, saved links and course materials live in different apps with no link to place or community.

---

## Goals

1. **Connect the university.** Build one shared, location-aware space that links students across all 25 CUNY campuses.
2. **Make knowledge collective.** Let students share notes and resources with others taking the same course, even in different sections or at different campuses.
3. **Give students control over privacy.** Every contribution is private by default, and the student decides what to share.
4. **Help students organize daily.** Give students a reason to return each day, whether to organize their own course material, find campus events or connect with peers.
5. **Use AI with care.** Apply AI to summarize, categorize and search community knowledge, run on local open models where possible, and treat user content as untrusted input.
6. **Rely on community data, not outside feeds.** Design the platform so it improves as more students contribute, rather than depending on third-party data supply.

---

## Features

### Map and campus navigation
- Interactive **MapLibre GL** map with OpenFreeMap vector tiles (style can be changed through an environment variable)
- All **25 CUNY campuses** plotted, with campus selection and fly-to navigation
- **Super Pins**: nearby contributions cluster into hotspots that show a contribution count and expand on click
- **Time filter** to switch between activity from the last 24 hours and all-time contributions

### Contributions (pins)
- Create a pin at any map location with a title, notes, course code and campus
- Seven categories: **Notes, Events, Community, Questions, Opportunities, Housing, Resources**
- **Private or Collective** visibility for each pin
- **Real-time sync**: new and updated pins appear for other users immediately through Supabase Realtime
- Interactive contribution cards with cover images

### Rich content workspace
- **Drag-and-drop file uploads**, clipboard paste and URL attachments
- Supports images, PDFs, plain text, Word and PowerPoint documents, MP3/WAV audio and MP4 video (up to 20 MB per file)
- **YouTube embeds**
- Content **folders** inside each pin and a selectable **cover image**
- Per-pin workspace for related **people** and **tasks**

### Organization
- **Favorites**: save other students' pins
- **Personal collections** with drag-and-drop organization
- **Course-based collections** linked to a verified CUNY course catalog (seeded with BMCC courses, each linked to its official catalog source)
- Contribution search

### AI (Ollama)
- **Collective intelligence summaries**: an AI summary and keywords for the contributions in a hotspot or view
- **Natural-language discovery**: describe what you're looking for and the AI returns the matching contributions
- Runs on **Llama 3.2 (3B)** through Ollama, locally by default, with any Ollama-compatible endpoint supported

### Accounts
- Email and password registration and sign-in through **Supabase Auth**
- Individual student profiles with contribution ownership

> **Status:** CUNY Collective is an active prototype. The features above are implemented and still going through final integration testing.

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router) | Full-stack React framework, routing and server API routes |
| **UI** | [React 19](https://react.dev/) | Component-based interface |
| **Language** | [TypeScript](https://www.typescriptlang.org/) and JavaScript | Type-safe application code |
| **Design system** | [IBM Carbon Design System](https://carbondesignsystem.com/) (`@carbon/react`) | Accessible, consistent UI components |
| **Styling** | CSS and [Sass](https://sass-lang.com/) | Custom "coastal" visual theme |
| **Mapping** | [MapLibre GL JS 5](https://maplibre.org/) | Open-source WebGL vector map rendering and clustering |
| **Map tiles** | [OpenFreeMap](https://openfreemap.org/) | Free, open vector tile hosting |
| **Database** | [Supabase](https://supabase.com/) (PostgreSQL) | Relational data with row-level security |
| **Authentication** | Supabase Auth | Student registration, sessions and JWT-based API authorization |
| **File storage** | Supabase Storage | Private bucket for uploaded pin content |
| **Real-time** | Supabase Realtime | Live pin updates across clients |
| **AI runtime** | [Ollama](https://ollama.com/) | Self-hosted large language model inference |
| **AI model** | Meta Llama 3.2 (3B) | Summaries, keyword extraction and semantic search |

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                     Browser (Next.js client)                 │
│  CollectiveApp ─┬─ CollectiveMap (MapLibre, clustering)      │
│                 ├─ PinCard / PinWorkspace / PinContent       │
│                 ├─ CoursePicker                              │
│                 └─ CollectiveAI                              │
└───────┬───────────────────────────────┬──────────────────────┘
        │ supabase-js (anon key + JWT)  │ POST /api/collective/ai
        ▼                               ▼  (Bearer token)
┌──────────────────────────┐   ┌──────────────────────────────┐
│        Supabase          │   │   Next.js API route (Node)   │
│  • Postgres + RLS        │◄──┤  • Verifies user session     │
│  • Auth                  │   │  • Loads only pins the user  │
│  • Storage (private)     │   │    is allowed to see         │
│  • Realtime              │   │  • Calls Ollama, validates   │
└──────────────────────────┘   │    and filters the output    │
                               └──────────────┬───────────────┘
                                              ▼
                               ┌──────────────────────────────┐
                               │   Ollama (Llama 3.2 3B)      │
                               └──────────────────────────────┘
```

### Data model

| Table | Description |
|---|---|
| `collective_pins` | Core contributions: location, category, course, campus, visibility |
| `collective_content` | Files and links attached to a pin, with folder and cover metadata |
| `collective_collections` | Student-owned collections, optionally tied to a campus and course |
| `collective_collection_pins` | Many-to-many link between collections and pins |
| `collective_favorites` | Pins a student has saved |
| `collective_courses` | Verified CUNY course catalog entries, each with a source URL |
| `collective_pin_people` / `collective_pin_tasks` | Owner-only workspace data for each pin |

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 20 or later and npm
- A [Supabase](https://supabase.com/) project (the free tier works)
- [Ollama](https://ollama.com/download), needed only for the AI features

### 1. Clone and install

```bash
git clone <repository-url>
cd homeEnv
npm ci
```

### 2. Configure environment variables

Create a `.env.local` file in the project root:

```env
# Required: Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Optional: AI (defaults shown)
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=llama3.2:3b
OLLAMA_API_TOKEN=            # only if your Ollama endpoint requires a bearer token

# Optional: custom MapLibre style URL (defaults to OpenFreeMap Liberty)
NEXT_PUBLIC_COLLECTIVE_MAP_STYLE=
```

> `.env*` files are git-ignored. Never commit keys.

### 3. Set up the database

In the Supabase dashboard, open **SQL Editor** and run these migrations from `supabase/` in order:

| Order | File | What it does |
|---|---|---|
| 1 | `001_collective.sql` | Pins, collections, favorites and row-level security policies |
| 2 | `003_collective_realtime.sql` | Adds pins to the Realtime publication |
| 3 | `006_courses.sql` | Course catalog and course-linked collections |
| 4 | `010_upload_repair.sql` | Private storage bucket, content table, folders, covers and the pin workspace (idempotent) |

`004`, `005` and `008` are earlier versions of the content and workspace schema. `010` includes everything they contain and can safely be run on top of them.

### 4. Start the AI model (optional)

```bash
ollama pull llama3.2:3b
ollama serve
```

The rest of the app works without Ollama. Only the AI panel needs it.

### 5. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), create an account and drop your first pin.

### Production build

```bash
npm run build
npm start
```

---

## Project Structure

```
├── app/
│   ├── page.js                     # Home page: renders CUNY Collective
│   ├── layout.js                   # Root layout, global styles, metadata
│   ├── collective/page.js          # /collective route
│   └── api/
│       ├── collective/ai/route.ts  # Authenticated Ollama endpoint (summary and search)
│       └── rentals/route.js        # Legacy HomeENV rental listings endpoint
├── components/collective/
│   ├── CollectiveApp.tsx           # App shell: auth, state, filters, realtime
│   ├── CollectiveMap.tsx           # MapLibre map, campus markers, Super Pin clustering
│   ├── PinCard.tsx                 # Contribution card
│   ├── PinWorkspace.tsx            # Pin detail workspace
│   ├── PinContent.tsx              # Uploads, links, embeds, folders
│   ├── PinCover.tsx                # Cover image rendering
│   ├── CoursePicker.tsx            # Campus and course selection
│   ├── CollectiveAI.tsx            # AI summary and discovery panel
│   └── coastal.css                 # Visual theme
├── lib/
│   ├── collective-client.ts        # Supabase client factory
│   └── cuny-campuses.ts            # All 25 CUNY campus locations
├── types/collective.ts             # Shared TypeScript types
└── supabase/                       # SQL migrations
```

---

## Security and Privacy

Student data is protected at the database layer, not only in the UI:

- **Row-level security on every table.** Students can read their own pins and pins shared as *Collective*. Only the owner can update or delete a pin.
- **Private by default.** New pins are `private` until the student shares them.
- **Private file storage.** Uploads go to a non-public bucket. Access policies check pin ownership and visibility, and allowed file types and sizes are enforced on the server.
- **AI requests are authorized per user.** The AI endpoint checks the caller's session, sends the model only contributions that user is allowed to see, and limits input size.
- **Prompt-injection safeguards.** The model is told to treat contributions as untrusted data. Its output is parsed as JSON, and any returned IDs are checked against the set of pins that were actually provided.
- **Local-first AI.** By default, contribution text goes to a self-hosted Ollama instance rather than a third-party AI service.

---

## Roadmap

- [ ] **3D Knowledge Orbs**: launch hotspots as interactive 3D and AR objects for exploring the knowledge tied to a physical location
- [ ] AI-assisted automatic categorization of new contributions
- [ ] Expand the verified CUNY course catalog beyond the initial courses
- [ ] Cross-account functionality and privacy testing
- [ ] Mobile-responsive layout
- [ ] Hosted AI backend for production
- [ ] Production deployment
- [ ] Presentation and demonstration video

---

## Contributors

Built by a team of CUNY students. Contributions, issues and feedback are welcome: open an issue or submit a pull request.

---

## License

This project is licensed under the **MIT License**. See [LICENSE](LICENSE) for details.

CUNY Collective is a student project and is not affiliated with or endorsed by The City University of New York. Campus names and locations are used for identification only.
