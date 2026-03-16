/**
 * Twilio Inbound SMS Webhook Handler
 * POST /api/twilio-webhook
 *
 * Set Twilio webhook URL to:
 *   https://forti-acquisition.vercel.app/api/twilio-webhook
 *
 * Handles:
 * - STOP/opt-out → removes from sequence, never contacts again
 * - Positive reply → marks as replied, stops sequence
 * - Questions → auto-responds with info
 * - Updates contact state in Redis for sequence tracking
 * - Auto-pushes classified responses to VA Tracker (Redis-backed)
 */

import { getRedis, KEYS } from './lib/redis.js';

// VA Tracker Redis key (shared with /api/va-tracker)
const VA_TRACKER_KEY = 'va:tracker:all';

// Map classification → VA tracker level
const CLASSIFICATION_TO_LEVEL = {
  positive: 'HOT',
  question: 'WARM',
  negative: 'COLD',
  optout: 'COLD',
  other: 'WARM',
};

const WAITLIST_URL = process.env.WAITLIST_URL || 'https://ride4d.com';

function classifyMessage(body) {
  const lower = (body || '').toLowerCase().trim();

  // Opt-out
  if (/^(stop|unsubscribe|remove|cancel|quit|end)$/i.test(lower) || lower.includes('stop') || lower.includes('unsubscribe') || lower.includes('remove me')) {
    return 'optout';
  }

  // Positive
  if (/\b(yes|interested|sign me up|tell me more|sounds good|i'm in|im in|sure|absolutely|let's do it|count me in)\b/i.test(lower)) {
    return 'positive';
  }

  // Question
  if (lower.includes('?') || /\b(what|how|who|when|where|why|how much|pay|cost|fee)\b/i.test(lower)) {
    return 'question';
  }

  // Negative
  if (/\b(no|not interested|no thanks|no thank you|pass|nah)\b/i.test(lower)) {
    return 'negative';
  }

  return 'other';
}

const RESPONSES = {
  optout: `You've been removed and won't receive further messages from Forti. Take care!`,
  positive: `Great to hear from you! Here's the quick signup -- it's free for your company: ${WAITLIST_URL}. Add your team and we'll start sending paid work your way. Any questions, just text back.`,
  question: `Great question! Forti is a premium rideshare & security platform in Miami. We send paid work directly to companies like yours -- rides or security gigs. Free to join, add your team, get bookings. Full details: ${WAITLIST_URL}`,
  negative: `No problem at all. If anything changes, you can always check us out at ${WAITLIST_URL}. Wishing you the best.`,
  other: `Thanks for your reply! Learn more about Forti here: ${WAITLIST_URL}`,
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { From, Body, MessageSid } = req.body;
  const phone = From || '';
  const classification = classifyMessage(Body);

  console.log(`Inbound SMS from ${phone}: "${Body}" → ${classification}`);

  // Update Redis sequence state
  try {
    const redis = getRedis();
    const cleanPhone = phone.replace(/\D/g, '');

    if (classification === 'optout') {
      // Add to opt-out set
      await redis.sadd(KEYS.optouts(), phone);
      await redis.sadd(KEYS.optouts(), cleanPhone);

      // Update contact status
      const contact = await redis.get(KEYS.contact(phone));
      if (contact) {
        await redis.set(KEYS.contact(phone), { ...contact, status: 'opted_out' });
      }
    } else if (classification === 'positive' || classification === 'question') {
      // Mark as replied -- stop the sequence
      const contact = await redis.get(KEYS.contact(phone));
      if (contact) {
        await redis.set(KEYS.contact(phone), {
          ...contact,
          status: 'replied',
          repliedAt: new Date().toISOString(),
          replyText: Body,
          replyClassification: classification,
        });
      }
    } else if (classification === 'negative') {
      const contact = await redis.get(KEYS.contact(phone));
      if (contact) {
        await redis.set(KEYS.contact(phone), {
          ...contact,
          status: 'completed',
          repliedAt: new Date().toISOString(),
          replyText: Body,
          replyClassification: 'negative',
        });
      }
    }
  } catch (err) {
    // Redis not configured -- log and continue
    console.error('Redis update failed:', err.message);
  }

  // Push to VA Tracker (skip opt-outs — they're removed, not tracked)
  if (classification !== 'optout') {
    try {
      const redis = getRedis();
      const id = Date.now().toString();
      const date = new Date().toISOString().slice(0, 10);
      const level = CLASSIFICATION_TO_LEVEL[classification] || 'WARM';

      // Try to get company name from contact record
      const contact = await redis.get(KEYS.contact(phone));
      const company = contact?.company || contact?.name || '';

      const entry = {
        id,
        level,
        company,
        contact: contact?.name || '',
        phone,
        email: '',
        channel: 'SMS',
        notes: Body || '',
        message: Body || '',
        date,
      };

      const entries = (await redis.get(VA_TRACKER_KEY)) || [];
      entries.push(entry);
      await redis.set(VA_TRACKER_KEY, entries);
    } catch (err) {
      console.error('VA Tracker push failed:', err.message);
    }
  }

  // Return TwiML response
  const responseText = RESPONSES[classification] || RESPONSES.other;
  res.setHeader('Content-Type', 'text/xml');
  res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>${responseText}</Message>
</Response>`);
}
