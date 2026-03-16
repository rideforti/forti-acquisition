/**
 * SMS Sequence Runner — Vercel Cron Job
 * GET /api/sms-sequence-run
 *
 * Runs daily (configured in vercel.json crons).
 * Checks all active contacts, sends the next step if due, respects daily limits.
 *
 * Protected by CRON_SECRET env var to prevent unauthorized triggers.
 */

import { getRedis, KEYS } from './lib/redis.js';
import { TEMPLATES, fillTemplate } from './lib/sms-templates.js';

export default async function handler(req, res) {
  // Verify cron secret (Vercel sends this header for cron jobs)
  const authHeader = req.headers['authorization'];
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    // Also allow manual trigger with ?secret= param
    if (req.query.secret !== cronSecret) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
  }

  const redis = getRedis();
  const today = new Date().toISOString().slice(0, 10);
  const now = new Date();

  // Load config
  const config = await redis.get(KEYS.config()) || {
    dailyLimit: 100,
    stepDelayDays: 3,
    waitlistURL: 'ride4d.com',
    paused: false,
  };

  if (config.paused) {
    return res.status(200).json({ status: 'paused', message: 'Sequence is paused.' });
  }

  // Get today's send count
  const stats = await redis.get(KEYS.stats(today)) || { sent: 0, failed: 0, skipped: 0 };

  if (config.dailyLimit > 0 && stats.sent >= config.dailyLimit) {
    return res.status(200).json({ status: 'limit_reached', sent: stats.sent, limit: config.dailyLimit });
  }

  // Get all contact phone numbers
  const phones = await redis.smembers(KEYS.allContacts());
  const optouts = await redis.smembers(KEYS.optouts());
  const optoutSet = new Set(optouts);

  // Get Twilio config
  const twilioSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioPhone = process.env.TWILIO_PHONE_NUMBER;

  if (!twilioSid || !twilioToken || !twilioPhone) {
    return res.status(500).json({ error: 'Twilio credentials not configured in env vars.' });
  }

  const results = { sent: 0, skipped: 0, completed: 0, failed: 0 };

  for (const phone of phones) {
    // Check daily limit
    if (config.dailyLimit > 0 && (stats.sent + results.sent) >= config.dailyLimit) {
      break;
    }

    // Skip opted-out contacts
    const cleanPhone = phone.replace(/\D/g, '');
    if (optoutSet.has(cleanPhone) || optoutSet.has(phone)) {
      results.skipped++;
      continue;
    }

    const contact = await redis.get(KEYS.contact(phone));
    if (!contact) {
      results.skipped++;
      continue;
    }

    // Skip if not active
    if (contact.status !== 'active') {
      results.skipped++;
      continue;
    }

    // Determine if it's time to send
    const currentStep = contact.step || 0;
    const lastSent = contact.lastSent ? new Date(contact.lastSent) : null;

    let shouldSend = false;

    if (currentStep === 0) {
      // Never sent -- send Step 1
      shouldSend = true;
    } else if (currentStep < 2 && lastSent) {
      // Check if enough days have passed for next step
      const daysSince = Math.floor((now - lastSent) / (1000 * 60 * 60 * 24));
      if (daysSince >= (config.stepDelayDays || 3)) {
        shouldSend = true;
      }
    } else if (currentStep >= 2) {
      // Sequence complete
      await redis.set(KEYS.contact(phone), { ...contact, status: 'completed' });
      results.completed++;
      continue;
    }

    if (!shouldSend) {
      results.skipped++;
      continue;
    }

    // Get the right template
    const nextStep = currentStep + 1;
    const persona = contact.persona || 'driver';
    const templateSet = TEMPLATES[persona] || TEMPLATES.driver;
    const template = templateSet[`step${nextStep}`];

    if (!template) {
      results.skipped++;
      continue;
    }

    const message = fillTemplate(template, contact, config);

    // Send via Twilio
    try {
      const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`;
      const auth = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');

      const body = new URLSearchParams({
        To: contact.phone,
        From: twilioPhone,
        Body: message,
      });

      const response = await fetch(twilioUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
      });

      const data = await response.json();

      if (response.ok) {
        // Update contact state
        await redis.set(KEYS.contact(phone), {
          ...contact,
          step: nextStep,
          lastSent: now.toISOString(),
          lastMessageSid: data.sid,
          status: nextStep >= 2 ? 'completed' : 'active',
        });
        results.sent++;
      } else {
        console.error(`Failed to send to ${contact.phone}: ${data.message}`);
        results.failed++;
      }
    } catch (err) {
      console.error(`Error sending to ${contact.phone}: ${err.message}`);
      results.failed++;
    }

    // Small delay between sends to respect rate limits
    await new Promise(r => setTimeout(r, 1100));
  }

  // Save daily stats
  await redis.set(KEYS.stats(today), {
    sent: (stats.sent || 0) + results.sent,
    failed: (stats.failed || 0) + results.failed,
    skipped: (stats.skipped || 0) + results.skipped,
  });

  return res.status(200).json({
    status: 'ok',
    date: today,
    results,
    totalSentToday: (stats.sent || 0) + results.sent,
    dailyLimit: config.dailyLimit,
  });
}
