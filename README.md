# StudyMate AI

AI study companion: organize subjects and notes, chat about your notes, and generate quizzes — built with Next.js, Supabase, and Gemini.

## Setup

1. Copy `.env.local.example` to `.env.local` and fill in:

   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (account deletion)
   - `GEMINI_API_KEY`

2. Run the SQL in `supabase/schema.sql` in your Supabase project.

3. Install and run:

```bash
npm install
npm run dev
```

## Deploy (Vercel)

Connect this repo in Vercel and set the same environment variables as above.
