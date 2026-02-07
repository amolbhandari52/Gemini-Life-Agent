# Gemini Life Agent

AI-powered autonomous goal execution planning system built with Next.js 14, Gemini API, and Supabase.

## Features

- **Autonomous Planning**: Generate comprehensive 30-day execution plans for any life goal
- **Multi-Step Reasoning**: AI analyzes and adapts plans based on progress
- **Progress Tracking**: Visual dashboard with real-time progress indicators
- **Review Loop**: Simulate daily progress with AI-powered feedback

## Tech Stack

- **Next.js 14** with App Router and TypeScript
- **Tailwind CSS** for modern, responsive UI
- **Supabase** for database (free tier)
- **Gemini API** for AI-powered planning and review
- **Vercel-ready** deployment configuration

## Quick Start

### Prerequisites

- Node.js 18+ installed
- Supabase account (free tier)
- Google AI Studio account for Gemini API key

### 1. Clone and Install

```bash
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run:

```sql
CREATE TABLE goals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  days JSONB NOT NULL,
  progress INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

3. Copy your project URL and anon key from Settings > API

### 3. Get Gemini API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy the key

### 4. Configure Environment

Create `.env.local` file:

```bash
GEMINI_API_KEY=your_gemini_api_key_here
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Usage

1. **Enter a Goal**: Type any life goal (e.g., "Learn to play guitar")
2. **AI Generates Plan**: Gemini creates a detailed 30-day roadmap
3. **Track Progress**: View daily tasks and overall progress
4. **Simulate Days**: Click "Simulate Next Day" to advance and get AI feedback

## Project Structure

```
/app
  /api
    /plan/route.ts          # Plan generation and fetching
    /review/route.ts        # Progress review
  /dashboard/page.tsx       # Dashboard view
  /page.tsx                 # Landing page
  globals.css               # Global styles
  layout.tsx                # Root layout
/components
  GoalForm.tsx              # Goal input form
  Dashboard.tsx             # Dashboard UI
/lib
  gemini.ts                 # Gemini API integration
  supabase.ts               # Supabase client and helpers
/types
  plan.ts                   # TypeScript interfaces
```

## Database Schema

### goals table

| Column     | Type      | Description                    |
|------------|-----------|--------------------------------|
| id         | uuid      | Primary key                    |
| title      | text      | Goal title                     |
| summary    | text      | Plan overview                  |
| days       | jsonb     | Array of 30 daily tasks        |
| progress   | int       | Current day (0-30)             |
| created_at | timestamp | Creation timestamp             |

## API Routes

### POST /api/plan

Generate a new 30-day plan for a goal.

**Request:**
```json
{
  "goal": "Learn to play guitar"
}
```

**Response:**
```json
{
  "success": true,
  "goalId": "uuid"
}
```

### GET /api/plan

Fetch the latest goal.

**Response:**
```json
{
  "goal": {
    "id": "uuid",
    "title": "Learn to Play Guitar",
    "summary": "...",
    "days": [...],
    "progress": 0,
    "created_at": "..."
  }
}
```

### POST /api/review

Review progress and update plan.

**Request:**
```json
{
  "goalId": "uuid"
}
```

**Response:**
```json
{
  "success": true,
  "goal": {...},
  "message": "Great progress! Keep going..."
}
```

## Deployment

### Deploy to Vercel

1. Push code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables
4. Deploy

### Environment Variables for Production

Set these in Vercel:
- `GEMINI_API_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Development Notes

- Single-user mode (no authentication)
- Hackathon-optimized architecture
- Production-ready UI/UX
- Error handling included
- Mobile responsive

## License

MIT
