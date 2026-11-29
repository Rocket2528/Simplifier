# Simplifier (AI Information Simplifier)

> **Core Principle**: *"Clarity without losing meaning."*

Simplifier is an AI web application designed to translate dense, complicated texts (legal clauses, medical lab notes, banking terms, technical specifications) into clear, plain-English explanations without altering any facts, numbers, dates, conditions, or warnings.

Built mobile-first from Figma designs, powered by **React 18 + Vite + TypeScript + Tailwind CSS** and backed by **Supabase Auth, Database, and Edge Functions**.

---

## 📱 Features & Highlights

- **Pixel-Faithful Design**: Matches the 6 Figma frames (Log In, Create Account, Workspace, Validation/Review, Explanation, and Privacy).
- **Zero-Retention Architecture**:
  - Raw submitted texts and generated summaries are **never** stored in database tables or logs.
  - Telemetry database records only metadata: `requestId`, `userId`, `charCount`, `status`, `errorCode`, and `latencyMs`.
  - Browser sessions and drafts are held strictly in `sessionStorage` (cleared immediately when the browser tab closes).
- **Factual Accuracy & Preservation Safeguards**:
  - Regex fact-extraction scans source text for all dates, numbers, timeframes, percentages, and currencies.
  - Verifies presence in generated summaries before returning results to users.
  - Automatic retry and hard fail-safe (`MEANING_CHECK_FAILED`) if numbers or dates are dropped.
  - Flags potential negation flips (e.g. if a prohibition clause was lost).
- **Smart Sentence Boundary Trimming**:
  - Automatically identifies sentence-ending punctuation (`.`, `!`, `?`) right before the 2,500-character ceiling to prevent clipped thoughts.
  - Highlights excess text with one-click copy.
- **Frictionless Anonymous Guest Access**:
  - First-time visitors land directly on the Workspace without mandatory registration.
  - Supabase anonymous authentication assigns a guest UUID to enable fair rate limiting (20 requests/hour).
  - Users can optionally sign up or sign in at any time.

---

## 🛠️ Project Structure

```
simplifier/
├── index.html
├── package.json
├── tailwind.config.ts
├── vite.config.ts
├── supabase/
│   ├── migrations/
│   │   └── 20261127000000_create_usage_events.sql
│   └── functions/
│       └── simplify/
│           ├── index.ts          # Edge Function entrypoint
│           ├── types.ts          # Request & Response types
│           ├── validation.ts     # Input length & language check
│           ├── preservation.ts   # Regex fact & negation audit
│           └── prompt.ts         # System prompt enforcing strict JSON
└── src/
    ├── main.tsx
    ├── App.tsx                   # React Router route registry
    ├── index.css                 # Tailwind tokens & accessibility styles
    ├── types/                    # Shared TypeScript interfaces
    ├── lib/
    │   ├── supabase.ts           # Supabase client + fallback mock auth
    │   ├── constants.ts          # Character limits, example snippets, privacy claims
    │   ├── preservation.ts       # Shared meaning check verification
    │   ├── validation.ts         # Shared language check
    │   └── edgeFunctionService.ts# Supabase Edge Function caller + sandbox worker
    ├── context/
    │   ├── AuthContext.tsx       # Supabase session & anonymous auth
    │   └── SimplifierContext.tsx # Central state machine, draft, and sessions
    ├── components/
    │   ├── common/               # Button, Input, Card, Chip, Header, BottomNav
    │   ├── workspace/            # SourcePassage, ExampleChips
    │   └── feedback/             # LoadingView, ErrorView
    └── screens/
        ├── WorkspaceScreen.tsx   # Route / (Source Passage & Example Chips)
        ├── ReviewScreen.tsx      # Route /review (Trim Text & Excess Highlighter)
        ├── ResultScreen.tsx      # Route /result (Plain English Summary & Preserved Terms)
        ├── PrivacyScreen.tsx     # Route /privacy (Enforced Privacy Guarantees)
        ├── LoginScreen.tsx       # Route /login (Supabase Password & Google Auth)
        ├── SignupScreen.tsx      # Route /signup (Full Name, Strength Hint)
        └── SessionsScreen.tsx    # Ephemeral browser session list
```

---

## 🚀 Getting Started (Local Development)

### Prerequisites
- Node.js 18+ (tested on Node v22)
- npm 10+

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy the example environment file:
```bash
cp .env.example .env.local
```

For immediate zero-config testing, `.env.local` can remain blank: Simplifier will automatically use its built-in sandbox worker with full fact preservation and state verification.

To connect to your live Supabase project:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 3. Run Development Server
```bash
npm run dev
```
Visit `http://localhost:5173` in your browser.

---

## ☁️ Supabase Production Setup Guide

### 1. Create a Supabase Project
1. Log into your [Supabase Dashboard](https://supabase.com/dashboard).
2. Click **New Project** and select your organization and region.

### 2. Enable Anonymous Sign-In
1. In your project dashboard, navigate to **Authentication** > **Providers** > **Anonymous**.
2. Toggle **Enable Anonymous Sign-Ins** to **ON** and save.
3. Under **Authentication** > **Providers** > **Email**, ensure email sign-ins are enabled.
4. (Optional) Under **Authentication** > **Providers** > **Google**, configure your Google OAuth Client ID and Secret.

### 3. Run Database Migrations
1. Open the **SQL Editor** in your Supabase dashboard.
2. Paste and run the contents of `supabase/migrations/20261127000000_create_usage_events.sql`:
```sql
create table if not exists public.usage_events (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  char_count int not null,
  status text not null,
  error_code text,
  latency_ms int,
  created_at timestamptz default now()
);

alter table public.usage_events enable row level security;

create index if not exists idx_usage_events_user_time 
  on public.usage_events (user_id, created_at desc);

create policy "Users can view own usage events"
  on public.usage_events for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Service role can insert usage events"
  on public.usage_events for insert
  to service_role
  with check (true);
```

### 4. Set Edge Function Secrets
The AI API key lives exclusively inside Supabase Edge Function secrets and is never exposed to the client.
Using the Supabase CLI:
```bash
supabase secrets set GEMINI_API_KEY="your-google-gemini-api-key"
# Or if using OpenAI:
# supabase secrets set OPENAI_API_KEY="your-openai-api-key"
```

### 5. Deploy the Edge Function
Deploy the `simplify` function:
```bash
supabase functions deploy simplify
```

---

## 🧪 Testing

Run the automated test suite verifying all 12 operational scenarios and edge cases:
```bash
node test_runner.mjs
```

All 16 assertions test:
- Empty & whitespace-only rejection
- Minimum character context guard (< 20 characters)
- Over-limit (> 2,500 characters) detection & sentence-boundary trimming
- Factual preservation on Legal Notice sample (14-day notice, 30-day cure period, March 31, 2026 cutoff)
- Deliberate fact-omission safeguard catch (`MEANING_CHECK_FAILED`)
- Negation flip detection
- Non-English rejection (`UNSUPPORTED_LANGUAGE`)
- 30-second timeout abort handling (`TIMEOUT`)
- Anonymous guest identity creation
- Sign up & password sign in with user metadata
- Duplicate in-flight submission blocking

---

## 🚢 Building for Production

Compile TypeScript and bundle assets:
```bash
npm run build
```
The output will be generated in `dist/`, ready for deployment to Cloudflare Pages, Vercel, Netlify, or any static hosting provider.
