# CLAUDE.md — Forti Acquisition Engine

## Overview

Lead generation and outreach automation for service provider acquisition. Client: Shanorris Fabien / Forti.

## Stack

- Node.js + Python scripts + Vercel Functions (no framework)
- Integrations: D7 Lead Finder, Instantly (email), Twilio (SMS), SendBlue (iMessage), Attio CRM

## Commands

```bash
npm run import-leads     # Import leads
npm run pull-leads       # Pull leads (Python)
npm run validate-emails  # Validate emails (Python)
```

## Architecture

- `api/` — Vercel serverless functions
- `scripts/` — Python utilities
- `leads/` — CSV data files
- `dashboard/` — Static HTML dashboard

## Rules

- **Read `OPERATIONS.md` before modifying outreach logic** — contains CAN-SPAM and Twilio A2P compliance rules
- All outreach must comply with CAN-SPAM (email) and A2P 10DLC (SMS) regulations
