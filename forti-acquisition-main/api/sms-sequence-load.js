/**
 * SMS Sequence — Load Contacts
 * POST /api/sms-sequence-load
 *
 * Body: { contacts: [{ phone, name, company, persona }], waitlistURL? }
 *
 * Loads contacts into the sequence engine. Skips duplicates and opted-out numbers.
 */

import { getRedis, KEYS } from './lib/redis.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const { contacts, waitlistURL } = req.body;

  if (!contacts || !Array.isArray(contacts) || contacts.length === 0) {
    return res.status(400).json({ error: 'Provide a contacts array with at least one entry.' });
  }

  const redis = getRedis();

  // Update waitlist URL in config if provided
  if (waitlistURL) {
    const config = await redis.get(KEYS.config()) || {};
    await redis.set(KEYS.config(), { ...config, waitlistURL });
  }

  // Get opted-out numbers
  const optouts = await redis.smembers(KEYS.optouts());
  const optoutSet = new Set(optouts);

  const results = { loaded: 0, skipped: 0, duplicate: 0, optedOut: 0 };

  for (const c of contacts) {
    if (!c.phone) {
      results.skipped++;
      continue;
    }

    const phone = c.phone.trim();
    const cleanPhone = phone.replace(/\D/g, '');

    // Skip opted-out
    if (optoutSet.has(cleanPhone) || optoutSet.has(phone)) {
      results.optedOut++;
      continue;
    }

    // Check if already exists
    const existing = await redis.get(KEYS.contact(phone));
    if (existing) {
      results.duplicate++;
      continue;
    }

    // Store contact
    await redis.set(KEYS.contact(phone), {
      phone,
      name: c.name || '',
      company: c.company || '',
      persona: c.persona || 'driver',
      step: 0,
      status: 'active',
      loadedAt: new Date().toISOString(),
      lastSent: null,
    });

    // Add to contacts set
    await redis.sadd(KEYS.allContacts(), phone);
    results.loaded++;
  }

  return res.status(200).json({
    success: true,
    results,
    totalInSequence: await redis.scard(KEYS.allContacts()),
  });
}
