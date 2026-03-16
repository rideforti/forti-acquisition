# Forti Acquisition Engine — Project Status

## Quick Reference
- **Client**: Forti (Shanorris Fabien / Root / Tori)
- **Project**: Service Provider Acquisition & Outreach Automation
- **Fee**: $3,940 (50/50 split)
- **Timeline**: 10 days from Feb 15, 2026
- **Deadline**: Miami Music Week, March 2026
- **Target**: 100-250+ service providers on waitlist

---

## Tool Access Status

| Tool | Status | What's Needed |
|------|--------|---------------|
| D7 Lead Finder | Active | API working, 100/day searches |
| Instantly (Email) | API working | Adam purchasing 5 mailboxes for warming |
| Twilio | Blocked | Need workspace invite + SID/Auth Token from client |
| SendBlue | Active | API confirmed working |
| CloseBot | Blocked | Login credentials not working, escalated to client |
| Google Sheets | N/A | Client building VA tracker in Lovable |

---

## Completed Deliverables

- [x] **Lead generation database — 6,110 unique leads**
  - 2,919 validated emails (MX-verified)
  - 6,056 phone numbers
  - Personas: 2,417 drivers, 2,117 security, 1,034 rental, 542 fleet
  - Cities: Miami, Ft Lauderdale, Orlando, Hollywood, Homestead, Boca Raton, WPB, Davie, Coral Gables, Hialeah, Pompano Beach, Doral
  - 100 D7 searches used (resets daily — can run more)
  - Files: `leads/forti_leads_master.csv`, `leads/forti_leads_validated.csv`, `leads/forti_leads_phone_only.csv`, persona-specific CSVs
  - Scripts: `scripts/pull_d7_results.py`, `scripts/validate_emails.py`

- [x] **Email templates — 3 sequences** (Drivers, Security, Transportation Co.)
  - 3 first-touch variants per sequence for A/B testing
  - Follow-up sequences (Day 3 + Day 7 breakup)
  - File: `email-templates.md`

- [x] **SMS templates — 3 sequences**
  - 2-3 variants per segment for A/B testing
  - Follow-up sequences + inbound response handlers + opt-out handling
  - CloseBot conversation flow scripts
  - File: `sms-templates.md`

- [x] **Dashboard — Static project tracker**
  - Pipeline metrics, channel status, timeline, deliverables checklist, blockers
  - File: `dashboard/index.html`

- [x] **Automation backend — Vercel-deployable**
  - Instantly lead importer (CSV → campaigns via API)
  - SendBlue inbound webhook handler (auto-classify + auto-respond)
  - Twilio webhook skeleton (ready for credentials)
  - Files: `api/instantly-import.js`, `api/sendblue-webhook.js`, `api/twilio-webhook.js`
  - Config: `vercel.json`, `package.json`

- [x] **CloseBot conversation flows** (light — ready to paste in)
  - Landing page inbound flow
  - SMS reply handling flow
  - Configuration notes
  - File: `closebot-flows.md`

- [x] **API credentials stored securely**
  - SendBlue, Instantly, D7 — all in `.env`
  - `.gitignore` prevents credential exposure

---

## Blocked on Client

| Item | Status | Impact |
|------|--------|--------|
| Twilio workspace + credentials | Requested | Can't send SMS to 6K phone leads |
| CloseBot login | Requested | Can't configure AI chatbot |
| Waitlist URL confirmation | Requested | Need CTA for all templates |

## Adam Handling

| Item | Status |
|------|--------|
| 5 email mailboxes for Instantly | Purchasing — warming takes 10-14 days |
| Additional email leads via Clay/Sales Nav | Pivoting to supplement D7 data |

---

## Remaining Deliverables

- [ ] Instantly workspace with warmed domains + live sequences
- [ ] Twilio SMS integration (when credentials arrive)
- [ ] CloseBot configuration (when login works)
- [ ] A/B testing framework (set up in Instantly when campaigns launch)
- [ ] Compliance documentation
- [ ] Written SOPs + recorded walkthrough
- [ ] Scalability playbook for new cities

---

## Project File Map

```
forti-acquisition/
├── .env                          # API credentials (gitignored)
├── .gitignore
├── vercel.json                   # Vercel deployment config
├── package.json
├── api/
│   ├── instantly-import.js       # Load leads into Instantly campaigns
│   ├── sendblue-webhook.js       # Inbound message handler
│   └── twilio-webhook.js         # SMS webhook (skeleton)
├── dashboard/
│   └── index.html                # Project tracker dashboard
├── leads/
│   ├── forti_leads_master.csv    # All 6,110 unique leads
│   ├── forti_leads_validated.csv # 2,919 email-verified leads
│   ├── forti_leads_phone_only.csv# 3,156 phone-only leads
│   ├── forti_leads_driver.csv    # 2,417 driver leads
│   ├── forti_leads_security.csv  # 2,117 security leads
│   ├── forti_leads_rental.csv    # 1,034 rental leads
│   └── forti_leads_fleet.csv     # 542 fleet leads
├── scripts/
│   ├── pull_d7_results.py        # D7 API scraper + deduplicator
│   └── validate_emails.py        # Email format + MX validation
├── email-templates.md
├── sms-templates.md
├── closebot-flows.md
├── d7-search-strategy.md
├── sendblue-setup.md
└── PROJECT-STATUS.md
```
