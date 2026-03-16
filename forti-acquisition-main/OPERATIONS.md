# Forti Acquisition Engine — Operations Guide
## Compliance, SOPs & Scalability Playbook

---

# 1. Compliance Documentation

## Email (CAN-SPAM)
- Every email must include a working **unsubscribe link** (Instantly adds this automatically)
- Every email must include a **physical mailing address** in the footer
- Subject lines must not be misleading
- Honor unsubscribe requests within **10 business days** (aim for instant)
- Never email anyone who has opted out — Instantly manages this list automatically
- SPF, DKIM, and DMARC must be configured on all sending domains before any emails go out

## Email Deliverability
- **Domain warming**: New mailboxes must warm for 10-14 days before full-volume sending
- Start at 10-20 emails/day per mailbox, increase gradually
- Instantly handles warming automatically once mailboxes are connected
- **5 mailboxes** = ~250-500 emails/day at full ramp
- Monitor bounce rate — stay under 3%. If higher, pause and clean the list
- Monitor spam complaint rate — stay under 0.1%
- Blacklist monitoring: Check MXToolbox weekly for sending domain reputation

## SMS (Twilio A2P DLC)
- Twilio requires **A2P 10DLC registration** before sending business SMS
- Registration includes: brand registration (Forti's EIN + business info) and campaign registration
- Campaign use case: "Marketing — service provider recruitment"
- Every **first SMS** to a lead must include opt-out language: "Reply STOP to opt out"
- Honor STOP replies **immediately** — remove from all SMS lists, never message again
- Never send SMS before **8am** or after **9pm** in the recipient's local timezone
- Keep records of consent/opt-in source for every contact
- Start at low volume (1 msg/sec), scale with trust score
- Include business name (Forti) in every first message

## SendBlue / iMessage
- Do NOT use for bulk blasting — SendBlue is for conversational messaging only
- Rate limits: ~1 message/second
- Use for inbound response handling and chatbot conversations only
- Bulk outreach goes through Twilio

## Data & Privacy
- Store API credentials in .env files only — never commit to GitHub
- Lead data (CSVs) should not be shared publicly
- Opted-out contacts must be permanently removed from all outreach
- Keep a master suppression list across all channels (email + SMS)

---

# 2. Standard Operating Procedures (SOPs)

## SOP 1: Running a D7 Lead Search

**When**: Expanding to a new city or need more leads
**Who**: Anyone with D7 dashboard access or the hub dashboard

1. Open the Forti Acquisition Hub (or dash.d7leadfinder.com)
2. Enter a keyword (e.g., "limo service", "security guards") and city
3. Wait 35-180 seconds for results
4. Review results — check that leads have emails and/or phone numbers
5. Download as CSV
6. Run the email validation script before loading into Instantly:
   ```
   python3 scripts/validate_emails.py
   ```
7. Import validated leads into the appropriate Instantly campaign

**Keywords that work best**: limo service, security guards, taxi services, car rental, transportation service, shuttle service, fleet services, party bus

**Daily limit**: 100 searches/day (resets on a 24-hour rolling timer)

## SOP 2: Loading Leads into Instantly

**When**: New validated leads ready for email outreach
**Who**: Campaign manager

1. Ensure leads are validated (run validate_emails.py)
2. Open Instantly dashboard → Campaigns
3. Select the target campaign
4. Click "Add Leads" → Upload CSV
5. Map fields: email, first_name (from "name"), company_name (from "name"), phone
6. Alternatively, use the CLI:
   ```
   node api/instantly-import.js --import --campaign-id <ID> --csv leads/forti_leads_validated.csv
   ```
7. Verify leads loaded correctly in campaign dashboard

## SOP 3: Handling Inbound Replies

**When**: Leads reply to email or SMS
**Who**: VA or campaign manager

**Email replies** (via Instantly):
1. Check Instantly dashboard → Unibox for replies
2. Positive reply → Send waitlist link, mark as HOT in VA sheet
3. Question → Answer and send waitlist link, mark as WARM
4. Not interested → Mark as COLD, no further contact
5. Unsubscribe request → Instantly handles automatically

**SMS replies** (via SendBlue webhook):
1. Auto-classification handles most replies automatically
2. Check logs for any unclassified messages
3. HOT leads (positive reply) → VA follows up within 24 hours
4. STOP replies → Automatically removed, never contact again

## SOP 4: VA Follow-up Workflow

**When**: Daily during active campaign
**Who**: VA team

1. Open VA tracking sheet (Lovable dashboard)
2. Filter by engagement level: HOT first, then WARM
3. HOT leads: Call within 24 hours. Goal = get them to the waitlist or schedule a call with Forti team
4. WARM leads: Send a follow-up text or email. Goal = move them to HOT or waitlist
5. Log every interaction with date, channel, and outcome
6. Never call COLD leads or anyone who has opted out

## SOP 5: Weekly Performance Review

**When**: Every Monday
**Who**: Campaign manager

1. Pull stats from Instantly: emails sent, open rate, reply rate, bounce rate
2. Pull stats from Twilio/SendBlue: SMS sent, reply rate, opt-outs
3. Check: bounce rate under 3%? Spam complaints under 0.1%?
4. If underperforming: pause low-performing A/B variant, adjust subject lines
5. Update lead counts on the hub dashboard
6. Report to Forti team: leads contacted, replies, waitlist signups

---

# 3. Scalability Playbook — New City Expansion

## Overview

The entire system is designed to replicate for any new city. Here's the step-by-step process.

## Step 1: D7 Lead Scraping (Day 1)

Run these keyword searches for the new city:

**Driver keywords**: limo service, taxi services, transportation service, car service, shuttle service, black car service, airport transportation, party bus

**Security keywords**: security guards, private security, security service, security patrol, executive protection, event security

**Fleet/Rental keywords**: car rental, fleet services, bus charter

Use the hub dashboard scraper or run via API:
```
curl "https://dash.d7leadfinder.com/app/api/search/?keyword=limo+service&country=US&location=NEW_CITY&key=YOUR_KEY"
```

**Expected yield**: 200-600 leads per keyword depending on city size

## Step 2: Validate & Clean (Day 1)

```
python3 scripts/pull_d7_results.py   # Pull results
python3 scripts/validate_emails.py    # Validate emails
```

Remove duplicates, filter to valid emails + phones.

## Step 3: Set Up Campaigns (Day 2)

1. Duplicate existing Instantly campaigns
2. Update city name in subject lines and email body
3. Load validated leads for the new city
4. Assign to warmed mailboxes

## Step 4: Launch Outreach (Day 2-3)

1. Activate email campaigns in Instantly
2. Activate SMS campaigns in Twilio (if A2P approved for the new market)
3. Monitor for first 48 hours — check deliverability and reply rates

## Step 5: Scale What Works (Day 4+)

1. Kill underperforming A/B variants
2. Increase volume on high-performing sequences
3. Run additional D7 searches with new keyword variations
4. Brief VAs on the new city's leads

## City Expansion Checklist

- [ ] D7 searches run (8-15 keywords x new city)
- [ ] Leads validated and cleaned
- [ ] Instantly campaigns created with city-specific copy
- [ ] Leads loaded into campaigns
- [ ] SMS templates updated with city name
- [ ] VA briefed on new city leads
- [ ] First 48-hour monitoring complete
- [ ] Performance baseline established

## Estimated Timeline Per New City

| Task | Time |
|------|------|
| D7 scraping | 1-2 hours |
| Validation + cleaning | 30 minutes (automated) |
| Campaign setup | 1 hour |
| Launch + monitoring | Ongoing |
| **Total to launch** | **Half a day** |

## Cities Completed

- [x] Miami (primary)
- [x] Fort Lauderdale
- [x] Orlando
- [x] Hollywood
- [x] Homestead
- [x] Boca Raton
- [x] West Palm Beach
- [x] Davie
- [x] Coral Gables
- [x] Hialeah
- [x] Pompano Beach
- [x] Doral
