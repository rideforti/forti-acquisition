# SendBlue Setup Guide
## Forti — iMessage/SMS Chatbot Integration

---

## Step 1: Get Your API Credentials

1. Log into SendBlue dashboard
2. Navigate to **Settings** → **API** (or **Developer** section)
3. Copy your:
   - **API Key** (starts with something like `sb_...`)
   - **API Secret**
4. Save these somewhere secure — we'll need them for the automation code

---

## Step 2: Verify Your Sending Number

1. In SendBlue dashboard, go to **Numbers** or **Phone Numbers**
2. Check which number is assigned to your account
3. This is the number that will send iMessages/SMS to leads
4. Note: iMessage only works if BOTH sender and recipient are on Apple devices. Otherwise it falls back to SMS.

---

## Step 3: Test the API

Quick test to make sure credentials work (send to your own number):

```bash
curl -X POST https://api.sendblue.co/api/send-message \
  -H "sb-api-key-id: YOUR_API_KEY" \
  -H "sb-api-secret-key: YOUR_API_SECRET" \
  -H "Content-Type: application/json" \
  -d '{
    "number": "+1YOUR_PHONE_NUMBER",
    "content": "Test message from Forti SendBlue integration"
  }'
```

Expected response:
```json
{
  "status": "QUEUED",
  "message_id": "...",
  ...
}
```

---

## Step 4: Set Up Webhook for Inbound Messages

This is how we'll receive replies from leads and route them to CloseBot (once CloseBot access is resolved).

1. In SendBlue dashboard → **Webhooks** or **Settings**
2. Set the **Inbound Message Webhook URL** to your endpoint (we'll build this)
3. SendBlue will POST to this URL whenever someone replies

Webhook payload looks like:
```json
{
  "number": "+1XXXXXXXXXX",
  "content": "Yes I'm interested!",
  "is_outbound": false,
  "date_sent": "2026-02-18T...",
  "media_url": null
}
```

---

## Step 5: Understand Rate Limits

- SendBlue has rate limits depending on your plan
- For iMessage: typically 1 message per second
- For SMS fallback: similar limits
- **Do NOT use SendBlue for bulk blasting** — it's for conversational messaging
- Bulk SMS goes through Twilio. SendBlue handles the chatbot/reply layer.

---

## How SendBlue Fits in the Architecture

```
Lead replies to SMS (Twilio)
  → Twilio webhook forwards to our automation
  → Our code routes to SendBlue for iMessage reply (if Apple device)
  → OR routes to CloseBot for AI conversation
  → CloseBot responds via SendBlue

Lead clicks "Learn More" on mobile landing page
  → Pre-typed iMessage opens via SendBlue link
  → Lead hits send
  → SendBlue webhook fires
  → CloseBot handles the conversation
  → Qualified → Waitlist
  → Interested → VA follow-up sheet
```

---

## API Credentials Needed

Once you have them, share with me and I'll wire them into the automation code:

- [ ] SendBlue API Key
- [ ] SendBlue API Secret
- [ ] Sending phone number
- [ ] Webhook URL (we'll create this)
