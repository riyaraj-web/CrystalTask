# Crystal People (Lite)

Internal tool for monthly performance check-ins at Crystal Group. This is a hiring assignment prototype demonstrating AI-assisted performance reviews.

## Features

- **Manager dashboard**: Review 20 employees monthly with 3 metrics (1-5 scale) + written feedback
- **Employee dashboard**: View review history with sparkline and progress insights
- **AI assistance**: Draft comments, check for fairness, coach employees (all grounded in real data, never inventing facts)

## AI Features

| Feature | What it does | How it helps |
|---------|-------------|--------------|
| **Draft from my notes** | Transforms rough notes into structured, fair feedback grounded in scores and history | Saves time while maintaining consistency and kindness in tone |
| **Check for fairness** | Pre-submission audit for inconsistencies, vagueness, halo effect, unexplained score swings, bias patterns | Catches problems before they reach employees |
| **Summarise my progress** | Employee-facing coach that analyzes trends across reviews | Helps employees see patterns and actionable next steps |

## Setup

### 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. In the SQL Editor, run the schema from `supabase/schema.sql`
3. Get your project URL and anon key from Project Settings → API

### 2. Get a Groq API key

1. Go to [console.groq.com/keys](https://console.groq.com/keys)
2. Create a free account (no credit card required)
3. Generate a new API key

### 3. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
GROQ_API_KEY=your-groq-api-key-here
```

### 4. Install dependencies

```bash
npm install
```

### 5. Run locally

```bash
npx vercel dev
```

This runs the Vite dev server AND the `/api/ai` serverless function locally. Open [http://localhost:3000](http://localhost:3000).

### 6. Deploy to Vercel

```bash
npx vercel
```

Add the three environment variables in the Vercel dashboard under Project Settings → Environment Variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `GROQ_API_KEY`

Redeploy after adding environment variables.

## Demo Accounts

**Manager:**
- Username: `neha`
- Password: `crystal`

**Employees (pick any):**
- Usernames: `aarav`, `diya`, `arjun`, `ananya`, `vivaan`, `isha`, `aditya`, `saanvi`, `reyansh`, `myra`, `kabir`, `kiara`, `ayaan`, `riya`, `vihaan`, `navya`, `dhruv`, `anvi`, `atharv`, `zara`
- Password: `crystal`

## Tech Stack

- React 18 + Vite (JavaScript, plain CSS)
- Supabase (Postgres) via @supabase/supabase-js
- Vercel serverless function calling Groq API (llama-3.3-70b-versatile)
- Vercel deployment

## Project Structure

```
├── api/
│   └── ai.js                    # Serverless function for AI features
├── src/
│   ├── App.jsx                  # Main app with login and routing
│   ├── Manager.jsx              # Manager dashboard
│   ├── Employee.jsx             # Employee dashboard
│   ├── ui.jsx                   # Shared UI components
│   ├── users.js                 # Hardcoded users
│   ├── supabase.js              # Supabase client
│   ├── ai.js                    # AI client wrapper
│   ├── styles.css               # All styles
│   └── main.jsx                 # React entry point
├── supabase/
│   └── schema.sql               # Database schema
├── docs/
│   └── TECHNICAL.md             # Technical documentation
├── package.json
├── vite.config.js
├── .env.example
└── index.html
```

## Development Notes

- Build with `npm run build`
- Preview production build with `npm run preview`
- AI endpoint validates all inputs and handles errors gracefully
- AI failure never blocks saving a review
- All Supabase queries include error handling

## Security Note

This prototype uses hardcoded login for demo purposes. Production would use Supabase Auth with RLS policies scoped to `auth.uid()`.
