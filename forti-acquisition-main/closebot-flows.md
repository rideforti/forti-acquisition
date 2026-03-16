# CloseBot Conversation Flows
## Forti — Ready to paste in when login is resolved

---

## Flow 1: Inbound from Landing Page ("Learn More" tap)

**Trigger**: Lead sends pre-typed message via SendBlue link on mobile

```
Lead: Hey, I'm interested in learning more about driving/working with Forti in Miami!

Bot: Hey! Thanks for reaching out. I'm with Forti — a premium rideshare and security platform launching in Miami. Quick question — are you a driver, security professional, or both?

[Wait for reply]

If DRIVER:
Bot: Awesome! We're building our founding driver fleet right now. Forti pays more per ride than Uber or Lyft, and you'll be driving premium clients. Zero cost to join. Want me to get you on the priority waitlist?

If SECURITY:
Bot: Great! We're actively recruiting licensed security pros — armed and unarmed. You pick your gigs, keep more of the pay. No staffing agency middleman. Want me to get you on the priority waitlist?

If BOTH:
Bot: Even better! We need both drivers and security professionals. You can do either or both on the platform. Want me to get you on the priority waitlist?

[Wait for reply]

If YES:
Bot: Perfect — here's the link to lock in your spot: {{waitlistURL}}. We'll reach out with next steps before our March launch. Welcome to the team!

If NO / MAYBE:
Bot: No pressure at all. If you change your mind, you can sign up anytime here: {{waitlistURL}}. We launch in March — feel free to reach out with any questions.
```

---

## Flow 2: Inbound Reply to Outbound SMS

**Trigger**: Lead replies to a Twilio outbound SMS

```
[Classify reply using same logic as sendblue-webhook.js]

If POSITIVE (interested, yes, sign up, etc.):
Bot: Great to hear from you! Here's the quick signup: {{waitlistURL}} — takes 30 seconds. Any questions, just text back.

If QUESTION (how much, what is, requirements, etc.):
Bot: Great question! Forti is a premium rideshare & security platform in Miami. Drivers earn more per ride. Security pros pick their own gigs. Zero cost to join. Details + signup: {{waitlistURL}}

If OPTOUT (stop, unsubscribe):
Bot: You've been removed. No further messages. If you change your mind: {{waitlistURL}}
[FLAG AS OPTED OUT — never message again]

If OTHER / UNCLEAR:
Bot: Thanks for the reply! If you're interested in earning more as a driver or security professional in Miami, check out: {{waitlistURL}}
```

---

## CloseBot Configuration Notes

When you get login access:

1. **Create a new bot** named "Forti Recruiter"
2. **Connect to SendBlue** as the messaging channel
3. **Set the persona**: Friendly, professional recruiter. Not salesy. Conversational tone.
4. **Add voice notes / selfie recordings** from the Forti team (Root mentioned this in the meeting) to make it feel human
5. **Set business hours**: Route to bot 24/7, but flag hot leads for VA follow-up during business hours
6. **Waitlist URL variable**: Make this configurable so it's easy to update
