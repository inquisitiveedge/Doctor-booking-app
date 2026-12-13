# Clinic Booking App

## What it is
- Patients book appointment slots from their phone.
- Staff see today's queue.

## Stack
- Next.js
- Supabase (Postgres, auth)
- Deployed on Vercel

## Rules

### 1. No double booking, enforced in the database
- Two people must never get the same slot.
- Enforce this in the database (for example a unique constraint or an exclusion constraint on the slot), not in the UI.
- UI checks are fine for a better experience, but the database is the source of truth. The app must handle the database rejecting a booking and show a clear message.

### 2. Mobile first
- Design for phone screens first, then scale up to tablet and desktop.
- Buttons and tap targets are big enough to hit easily with a thumb (at least 44×44 px).
- Text is readable without zooming (body text at least 16px, good contrast).

### 3. No secrets in code
- No passwords, keys, tokens or API secrets in source code, commits, or logs.
- All of them go in `.env` files (`.env.local` for local development, Vercel environment variables for deployment).
- `.env*` files are in `.gitignore`. Keep a `.env.example` with variable names only, no values.
- Never expose server-only keys (such as the Supabase service role key) to the browser. Only `NEXT_PUBLIC_` variables may reach the client.

### 4. Plan first, wait for approval
- Before building any feature, show a plan and wait for explicit approval.
- Do not write feature code until the plan is approved.

### 5. State the tradeoff for every technical choice
- When making a technical choice, give the tradeoff in one line before committing to it.
- Format: `Choice: X — gain: ..., cost: ...`
