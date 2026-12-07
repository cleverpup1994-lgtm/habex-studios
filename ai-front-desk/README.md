# Rio Grande Comfort AC: AI Front Desk (demo)

A bilingual (English/Spanish) AI customer-support chatbot for a home-services business. It's a portfolio demo with a fictional company.

**What it does**
- Answers questions about prices, hours, service area and FAQs from a knowledge base (`lib/kb.ts`), so it never invents prices
- Books appointment requests (name, phone, city, service, time) using Gemini function calling
- Detects emergencies (gas smell, smoke, no AC with someone vulnerable at home), gives safety steps first, then hands off to a human
- Captures leads with a short summary for the office
- Owner dashboard at `/admin` with live updates and status tracking
- Abuse guard: per-IP and site-wide daily caps
- Never dead-ends: if every AI model is busy, the chat shows a callback form that saves a lead without AI

**Stack:** Next.js (App Router) · Gemini API (free tier) · Supabase (optional) · Vercel

## Environment variables
| Name | Required | Notes |
|---|---|---|
| `GEMINI_API_KEY` | yes | From Google AI Studio |
| `GEMINI_MODELS` | no | Comma list tried in order. Default `gemini-3.5-flash-lite,gemini-3.1-flash-lite,gemini-flash-latest`. Models that are busy, slow (14s) or unknown are skipped automatically. |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | no | If set, tickets persist in Supabase (`supabase/schema.sql`). Otherwise they're kept in memory. |
| `DAILY_CAP` / `PER_IP_CAP` | no | Defaults 400 / 25 messages per day |
| `ADMIN_KEY` | no | Header `x-admin-key` shows unmasked phone numbers |

## Run
```
npm install
npm run dev
```
