# Forti - SMS Outreach Templates
## Service Provider Acquisition - Miami Market

**Core positioning**: We send you paid work. Free to join. Your team, our premium demand.

**Audience**: D7 leads = companies (transportation co's, security firms, fleet operators). NOT individuals.

**Sending via**: Twilio (pending A2P DLC approval)
**Character limit**: Keep under 160 chars for single SMS where possible, max 320 for multi-part
**Opt-out**: Every first message MUST include "Reply STOP to opt out" (carrier requirement)
**A/B testing**: Run 2 variants per segment, measure reply rate

---

## SMS SEQUENCE 1: TRANSPORTATION COMPANIES

### SMS 1A -- Paid Work Hook
```
Hi {{firstName}}, this is {{senderName}} from Forti. We're a premium rideshare platform in Miami looking to send paid ride requests to companies like {{companyName}}. Free to join. Interested? {{waitlistURL}} Reply STOP to opt out
```

### SMS 1B -- Revenue Angle (A/B variant)
```
{{firstName}} -- want more premium ride bookings for {{companyName}}? Forti sends paid ride requests directly to professional transportation teams. Free signup, better rates. {{waitlistURL}} Reply STOP to opt out
```

### SMS 1C -- Social Proof (A/B variant)
```
Hey {{firstName}}, Miami transportation companies are joining Forti -- a premium rideshare platform that sends paid ride work directly to your team. Free to sign up. Add your drivers, get bookings: {{waitlistURL}} Reply STOP to opt out
```

---

### Follow-up SMS (Day 3, if no reply)
```
Hey {{firstName}}, following up -- Forti is launching in Miami next month with Miami Music Week. We need transportation companies to handle premium ride demand. Free for {{companyName}} to join: {{waitlistURL}}
```

### Final SMS (Day 6, if no reply)
```
Last note {{firstName}} -- Forti sends paid premium rides to companies like yours in Miami. Free to join, add your drivers, get paid work. If interested: {{waitlistURL}}. If not, no worries.
```

---

## SMS SEQUENCE 2: SECURITY COMPANIES

### SMS 2A -- Paid Work Hook
```
Hi {{firstName}}, this is {{senderName}} from Forti. We're an on-demand security platform in Miami looking to send paid protection gigs to companies like {{companyName}}. Free to join. {{waitlistURL}} Reply STOP to opt out
```

### SMS 2B -- Revenue Angle (A/B variant)
```
{{firstName}} -- want more security gigs for {{companyName}}'s team? Forti sends paid protection work directly to your guards. Armed & unarmed. Free signup, no middleman. {{waitlistURL}} Reply STOP to opt out
```

---

### Follow-up SMS - Security (Day 3)
```
Hey {{firstName}}, following up on Forti -- we send paid security gigs to companies like {{companyName}} in Miami. Free to join, add your guards, start getting work. {{waitlistURL}}
```

---

## SMS SEQUENCE 3: FLEET & RENTAL PARTNERS

### SMS 3A -- Partnership
```
Hi {{firstName}}, this is {{senderName}} from Forti -- a premium rideshare launching in Miami. We want to send paid ride work to {{companyName}}'s fleet. Free to join. Worth a quick chat? {{waitlistURL}} Reply STOP to opt out
```

---

## MOBILE OPT-IN FLOW (from landing page)

When a mobile user clicks "Learn more" on the funnel page, it opens a pre-typed text:

### Pre-typed iMessage/SMS (SendBlue)
```
Hey, I'm interested in learning more about partnering with Forti in Miami!
```

This triggers the CloseBot AI conversation flow:

### CloseBot Auto-Reply Sequence
```
Message 1 (immediate):
Hey! Thanks for reaching out. I'm with Forti -- a premium rideshare and security platform launching in Miami. Are you a transportation company, security firm, or an individual driver/guard?

Message 2 (if company):
Great! Here's how it works -- you sign up your company for free, add your drivers or guards to the platform, and we send paid work directly to your team. Premium clients, better rates than Uber/Lyft or staffing agencies. Want me to get you on the priority list?

Message 2 (if individual):
Awesome! We're building our founding team right now -- better pay, premium clients, and zero cost to join. Want me to get you on the priority waitlist?

Message 3 (if they say yes):
Perfect -- here's the link to sign up: {{waitlistURL}}. We'll reach out with next steps before our March launch. Welcome to the team!

Message 3 (if they say no/maybe):
No pressure at all. If you change your mind, you can always sign up here: {{waitlistURL}}. We'll be launching in March -- feel free to reach out anytime.
```

---

## INBOUND RESPONSE HANDLING

For leads who reply to outbound SMS:

### Positive Reply Auto-Response
```
Trigger: Reply contains "interested", "yes", "tell me more", "how", "sign up"
Response: Great to hear from you! Here's the quick signup -- it's free for your company: {{waitlistURL}}. Add your team and we'll start sending paid work your way. Any questions, just text back.
```

### Question Reply Auto-Response
```
Trigger: Reply contains "?", "what is", "how much", "pay"
Response: Great question! Forti is a premium rideshare & security platform in Miami. We send paid work directly to companies like yours -- rides or security gigs. Free to join, add your team, get bookings. Full details: {{waitlistURL}}
```

### Opt-out Handler
```
Trigger: Reply contains "stop", "unsubscribe", "remove"
Response: You've been removed and won't receive further messages from Forti. If you change your mind, visit {{waitlistURL}}. Take care!
Action: Immediately flag as opted out in tracking sheet. NEVER message again.
```

---

## COMPLIANCE NOTES - CRITICAL

### Twilio A2P DLC Requirements
- Campaign must be registered and approved before sending ANY messages
- Brand registration must be complete (Forti's EIN, business info)
- Campaign use case: "Marketing - lead generation for service provider recruitment"
- Message volume: Start at 1 msg/sec, scale with trust score
- All messages must include opt-out language on first contact

### SendBlue / iMessage Rules
- iMessage via SendBlue has higher deliverability but stricter rate limits
- Do NOT blast -- use for inbound conversation handling only
- Keep it conversational (this is why CloseBot handles the flow)

### General SMS Compliance
- Never send before 8am or after 9pm recipient's local time
- Honor opt-outs within 24 hours (ideally instant)
- Keep records of consent / opt-in source for every contact
- Include business name in every first message

## TEMPLATE VARIABLES REFERENCE

| Variable | Source | Notes |
|----------|--------|-------|
| `{{firstName}}` | D7 lead data | Contact name. Use "there" as fallback |
| `{{companyName}}` | D7 lead data | Business name from D7. Used in all sequences |
| `{{senderName}}` | Campaign config | "Adam" or team member name |
| `{{waitlistURL}}` | TBD | ride4d.com -- confirm with client |
