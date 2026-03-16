/**
 * VA Tracker API
 * GET  /api/va-tracker — List all responses (sorted HOT > WARM > COLD, then by date desc)
 * POST /api/va-tracker — Add a new response
 * DELETE /api/va-tracker?id=<id> — Remove a response
 *
 * Backed by Upstash Redis. All entries stored as a single JSON array.
 */

import { Redis } from '@upstash/redis';

const TRACKER_KEY = 'va:tracker:all';

function getRedis() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('Upstash Redis not configured');
  return new Redis({ url, token });
}

const LEVEL_ORDER = { HOT: 0, WARM: 1, COLD: 2 };

function sortEntries(entries) {
  return entries.sort((a, b) => {
    const levelDiff = (LEVEL_ORDER[a.level] ?? 3) - (LEVEL_ORDER[b.level] ?? 3);
    if (levelDiff !== 0) return levelDiff;
    return (b.date || '').localeCompare(a.date || '');
  });
}

export default async function handler(req, res) {
  // CORS for dashboard
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const redis = getRedis();

  // --- GET: List all entries ---
  if (req.method === 'GET') {
    try {
      const entries = (await redis.get(TRACKER_KEY)) || [];

      const sorted = sortEntries(entries);
      const counts = {
        total: sorted.length,
        hot: sorted.filter(e => e.level === 'HOT').length,
        warm: sorted.filter(e => e.level === 'WARM').length,
        cold: sorted.filter(e => e.level === 'COLD').length,
      };

      return res.status(200).json({ entries: sorted, counts });
    } catch (err) {
      console.error('VA Tracker GET error:', err.message);
      return res.status(500).json({ error: 'Failed to load tracker data' });
    }
  }

  // --- POST: Add new entry ---
  if (req.method === 'POST') {
    try {
      const { level, company, contact, phone, email, channel, notes, message } = req.body;

      if (!level) {
        return res.status(400).json({ error: 'level is required (HOT, WARM, or COLD)' });
      }

      const id = Date.now().toString();
      const date = new Date().toISOString().slice(0, 10);

      const entry = {
        id,
        level: level.toUpperCase(),
        company: company || '',
        contact: contact || '',
        phone: phone || '',
        email: email || '',
        channel: channel || '',
        notes: notes || '',
        message: message || '',
        date,
      };

      const entries = (await redis.get(TRACKER_KEY)) || [];
      entries.push(entry);
      await redis.set(TRACKER_KEY, entries);

      return res.status(201).json({ entry });
    } catch (err) {
      console.error('VA Tracker POST error:', err.message);
      return res.status(500).json({ error: 'Failed to add tracker entry' });
    }
  }

  // --- DELETE: Remove entry ---
  if (req.method === 'DELETE') {
    try {
      const id = req.query.id;
      if (!id) return res.status(400).json({ error: 'id is required' });

      const entries = (await redis.get(TRACKER_KEY)) || [];
      const filtered = entries.filter(e => e.id !== id);
      await redis.set(TRACKER_KEY, filtered);

      return res.status(200).json({ deleted: id });
    } catch (err) {
      console.error('VA Tracker DELETE error:', err.message);
      return res.status(500).json({ error: 'Failed to delete tracker entry' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
