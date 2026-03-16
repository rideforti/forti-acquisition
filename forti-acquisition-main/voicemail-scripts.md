# Forti - Voicemail Drop Scripts
## Service Provider Acquisition - Miami Market

**Use case**: Pre-recorded voicemail drops for leads who don't answer VA calls
**Audience**: D7 leads = companies (transportation co's, security firms, fleet operators)
**Core positioning**: We send you paid work. Free to join.

---

## VOICEMAIL 1: TRANSPORTATION COMPANIES

### VM 1A -- Paid Work Hook
```
Hey {{firstName}}, this is {{senderName}} calling from Forti. We're a premium rideshare platform launching in Miami and we're looking for transportation companies to send paid ride work to. It's completely free for your company to sign up -- you add your drivers, we send the bookings. If that sounds interesting, check us out at {{waitlistURL}} or give me a call back at this number. Talk soon.
```
**Duration**: ~20 seconds

### VM 1B -- Revenue Angle
```
Hi {{firstName}}, {{senderName}} with Forti here. I wanted to reach out because we're launching a premium rideshare platform in Miami and we're actively looking for transportation companies who want more paid ride requests for their drivers. No cost to join. We handle the clients, you handle the rides. Check out {{waitlistURL}} or call me back. Thanks.
```
**Duration**: ~18 seconds

---

## VOICEMAIL 2: SECURITY COMPANIES

### VM 2A -- Paid Work Hook
```
Hey {{firstName}}, this is {{senderName}} from Forti. We're a new on-demand security platform in Miami and we're looking for security companies to send paid protection gigs to. Armed and unarmed. It's free for your company to sign up -- you add your guards, we send the work. Check us out at {{waitlistURL}} or call me back. Thanks.
```
**Duration**: ~18 seconds

### VM 2B -- Revenue Angle
```
Hi {{firstName}}, {{senderName}} with Forti here. Quick message -- we're launching an on-demand security platform in Miami and we need licensed security companies to handle protection gigs for premium clients. Better pay than staffing agencies, and your team picks their own jobs. Visit {{waitlistURL}} or give me a ring back. Talk soon.
```
**Duration**: ~18 seconds

---

## VOICEMAIL 3: FLEET & RENTAL PARTNERS

### VM 3A -- Partnership
```
Hey {{firstName}}, this is {{senderName}} from Forti. We're launching a premium rideshare platform in Miami and we're looking for fleet partners. The idea is simple -- your vehicles and drivers, our premium ride demand. Free for your company. If you want to chat about a partnership, call me back at this number or visit {{waitlistURL}}. Thanks.
```
**Duration**: ~18 seconds

---

## DELIVERY NOTES

- Keep voicemails under 25 seconds -- anything longer gets skipped
- Sound natural, not scripted -- conversational tone
- Say the company name (Forti) and the URL clearly
- Leave callback number (use the Twilio number or a dedicated line)
- Drop voicemails only for leads marked WARM or HOT in the VA tracker
- Never leave more than 2 voicemails per lead (1 initial + 1 follow-up max)
- Follow-up voicemail should be shorter: "Hey {{firstName}}, {{senderName}} from Forti again. Just following up -- we'd love to send paid work to your team. Check us out at {{waitlistURL}} when you get a chance. Thanks."

## TEMPLATE VARIABLES

| Variable | Source | Notes |
|----------|--------|-------|
| `{{firstName}}` | D7 lead data | Contact name |
| `{{senderName}}` | VA name | Person leaving the voicemail |
| `{{waitlistURL}}` | TBD | ride4d.com -- confirm with client |
