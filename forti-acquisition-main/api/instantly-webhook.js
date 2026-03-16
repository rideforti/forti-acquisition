/**
 * Instantly Email Reply Webhook Handler
 * POST /api/instantly-webhook
 *
 * Set your Instantly webhook URL to:
 *   https://forti-acquisition.vercel.app/api/instantly-webhook
 *
 * Instantly fires webhooks on:
 *   - reply_received — lead replied to an email
 *   - email_opened — lead opened an email (optional, not tracked in VA)
 *   - link_clicked — lead clicked a link (optional)
 *
 * This handler classifies email replies and pushes them to the VA Tracker
 * in Redis so the VA team sees them in real time on the dashboard.
 */

import { Redis } from '@upstash/redis';

const VA_TRACKER_KEY = 'va:tracker:all';

function getRedis() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('Upstash Redis not configured');
  return new Redis({ url, token });
}

// Classify reply text into engagement level
const POSITIVE_KEYWORDS = ['interested', 'yes', 'yeah', 'sure', 'tell me more', 'sign up', 'sign me up', 'how do i join', 'join', 'apply', 'want to', 'count me in', 'sounds good', 'absolutely', "let's do it", "i'm in", 'love to', 'great', 'awesome'];
const NEGATIVE_KEYWORDS = ['not interested', 'no thanks', 'no thank you', 'remove', 'unsubscribe', 'stop', 'pass', 'no', 'not for us', 'wrong person'];
const QUESTION_KEYWORDS = ['how much', 'pay', 'what is', 'how does', 'when', 'where', 'requirements', 'cost', 'fee', 'how do', 'can you explain', 'more info'];

function classifyReply(text) {
  if (!text) return 'WARM';
  const lower = text.toLowerCase().trim();

  if (NEGATIVE_KEYWORDS.some(kw => lower.includes(kw))) return 'COLD';
  if (POSITIVE_KEYWORDS.some(kw => lower.includes(kw))) return 'HOT';
  if (lower.includes('?') || QUESTION_KEYWORDS.some(kw => lower.includes(kw))) return 'WARM';

  // Default: they replied, so at minimum warm
  return 'WARM';
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = req.body;

  // Instantly webhook payload varies by event type
  // Common fields: event_type, email, campaign_id, campaign_name
  // Reply fields: reply_text, lead_email, lead_first_name, lead_last_name, lead_company_name
  const eventType = body.event_type || body.event || '';

  // Only process replies — ignore opens/clicks
  if (eventType && eventType !== 'reply_received' && eventType !== 'reply') {
    return res.status(200).json({ status: 'ignored', reason: `event_type: ${eventType}` });
  }

  // Extract lead info from Instantly payload
  // Instantly v2 webhook fields
  const leadEmail = body.lead_email || body.email || body.to_email || '';
  const replyText = body.reply_text || body.text || body.body || body.message || '';
  const firstName = body.lead_first_name || body.first_name || '';
  const lastName = body.lead_last_name || body.last_name || '';
  const companyName = body.lead_company_name || body.company_name || body.company || '';
  const campaignName = body.campaign_name || body.campaign || '';

  if (!leadEmail && !replyText) {
    return res.status(200).json({ status: 'ignored', reason: 'no email or reply text' });
  }

  const level = classifyReply(replyText);

  console.log(`Instantly reply from ${leadEmail} (${companyName}): "${(replyText || '').slice(0, 100)}" → ${level}`);

  // Push to VA Tracker
  try {
    const redis = getRedis();
    const id = Date.now().toString();
    const date = new Date().toISOString().slice(0, 10);
    const contactName = [firstName, lastName].filter(Boolean).join(' ');

    const entry = {
      id,
      level,
      company: companyName,
      contact: contactName,
      phone: '',
      email: leadEmail,
      channel: 'Email',
      notes: replyText ? replyText.slice(0, 500) : `Reply from ${campaignName}`,
      message: replyText || '',
      date,
    };

    const entries = (await redis.get(VA_TRACKER_KEY)) || [];
    entries.push(entry);
    await redis.set(VA_TRACKER_KEY, entries);

    return res.status(200).json({ status: 'tracked', level, id });
  } catch (err) {
    console.error('Instantly webhook — VA Tracker push failed:', err.message);
    return res.status(500).json({ error: 'Failed to push to VA tracker' });
  }
}
