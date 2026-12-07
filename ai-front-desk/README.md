# Rio Grande Comfort AC: AI Front Desk (demo)

A bilingual (English/Spanish) AI customer-support chatbot for a home-services business. It's a portfolio demo with a fictional company.

**What it does**
- Answers questions about prices, hours, service area and FAQs from a knowledge base (`lib/kb.ts`), so it never invents prices
- Books appointment requests (name, phone, city, service, time) using Gemini function calling
- Detects emergencies (gas smell, smoke, no AC with someone vulnerable at home), gives safety steps first, then hands off to a human
- Captures leads with a short summary for the office
- Owner dashboard at `/admin` with live updates and status tracking
- Abuse guard: per-IP and site-wide daily caps

**Stack:** Next.js (App Router) · Gemini API (free tier) · Supabase (optional) · Vercel

## Environment variables
| Name | Required | Notes |
|---|---|---|
| `GEMINI_API_KEY` | yes | From Google AI Studio |
| `GEMINI_MODEL` | no | Default `gemini-2.5-flash` (falls back to `gemini-flash-latest`) |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | no | If set, tickets persist in Supabase (`supabase/schema.sql`). Otherwise they're kept in memory. |
| `DAILY_CAP` / `PER_IP_CAP` | no | Defaults 400 / 25 messages per day |
| `ADMIN_KEY` | no | Header `x-admin-key` shows unmasked phone numbers |

## Run
```
npm install
npm run dev
```
