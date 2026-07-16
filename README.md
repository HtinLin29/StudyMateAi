Here's the full README with that note included.

```markdown
# StudyMate AI

An AI-powered study companion that helps students organize their coursework, ask questions about their own notes, and test their understanding with auto-generated quizzes.

🔗 **Live Demo:** [studymate-ai.vercel.app](https://studymate-ai.vercel.app)

## Overview

StudyMate AI lets students create subject-based notes, chat with an AI assistant that answers grounded in their own material (not generic web knowledge), and generate quizzes on demand to test recall — with score history tracked over time.

> **Note:** This project currently uses the free tier of the Gemini API, so AI responses (chat and quiz generation) may be a little slow or occasionally lag under rate limits. This is a deliberate tradeoff to keep the project cost-free as a student build.

## Features

- **Subject & Note Organization** — Create subjects, add notes under each, edit and delete freely
- **AI Chat** — Ask questions about a note; responses are generated via the Gemini API using the note's content as context, so answers stay grounded in what you actually studied
- **Quiz Generation** — Auto-generate multiple-choice quizzes from any note's content, take them in-app, and get instant scoring with correct/incorrect breakdown
- **Score Tracking** — Past quiz attempts are saved per note so you can track progress over time
- **Authentication & Data Isolation** — Supabase Auth with Row Level Security ensures each user only ever sees their own data
- **Fully Responsive** — Mobile-optimized navigation drawer and tabbed note/chat view for small screens

## Tech Stack

**Frontend**
- Next.js 14 (App Router)
- TypeScript
- TailwindCSS
- shadcn/ui
- Framer Motion

**Backend / Data**
- Supabase (PostgreSQL, Auth, Row Level Security)
- Google Gemini API (`gemini-2.5-flash`) for chat and quiz generation, called server-side via Next.js API routes to keep credentials secure

## How It Works

1. User creates a subject and adds notes with their study material
2. Opening a note reveals a chat panel — questions are sent to `/api/chat`, which builds a prompt from the note content and recent conversation history, then calls Gemini and returns a grounded response
3. Clicking "Generate Quiz" sends the note content to `/api/quiz/generate`, which prompts Gemini to return structured JSON questions, parses and stores them
4. Submitting a quiz scores answers server-side and saves the attempt to quiz history

## Getting Started

1. Clone the repo
   ```bash
   git clone https://github.com/HtinLin29/studymate-ai.git
   cd studymate-ai
   ```

2. Install dependencies
   ```bash
   npm install
   ```

3. Set up environment variables — create `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   SUPABASE_SERVICE_ROLE_KEY=
   GEMINI_API_KEY=
   ```

4. Run the database schema
   Copy the contents of `/supabase/schema.sql` and run it in your Supabase project's SQL Editor.

5. Start the dev server
   ```bash
   npm run dev
   ```

## Author

Built by Htin Lin Aung 
— final-year ICT student at Rangsit University, Bangkok.
```
