/**
 * SMS Campaigns — Template Editor
 * GET  /api/sms-campaigns — Get all campaign templates
 * POST /api/sms-campaigns — Save/update a campaign template
 */

import { getRedis, KEYS } from './lib/redis.js';

const DEFAULT_CAMPAIGNS = {
  driver: {
    name: 'Transportation Companies',
    step1: `Hi {{name}}, this is Forti. We're a premium rideshare platform in Miami looking to send paid ride requests to companies like {{company}}. Free to join, add your drivers, get bookings. Interested? {{waitlistURL}} Reply STOP to opt out`,
    step2: `Hey {{name}}, following up -- Forti is launching in Miami next month with Miami Music Week. We need transportation companies to handle premium ride demand. Free for {{company}} to join: {{waitlistURL}}`,
  },
  security: {
    name: 'Security Companies',
    step1: `Hi {{name}}, this is Forti. We're an on-demand security platform in Miami looking to send paid protection gigs to companies like {{company}}. Free to join. {{waitlistURL}} Reply STOP to opt out`,
    step2: `Hey {{name}}, following up on Forti -- we send paid security gigs to companies like {{company}} in Miami. Free to join, add your guards, start getting work. {{waitlistURL}}`,
  },
  fleet: {
    name: 'Fleet & Rental Partners',
    step1: `Hi {{name}}, this is Forti -- a premium rideshare launching in Miami. We want to send paid ride work to {{company}}'s fleet. Free to join. Worth a quick chat? {{waitlistURL}} Reply STOP to opt out`,
    step2: `Hey {{name}}, circling back -- Forti brings premium ride demand, {{company}} brings the fleet. Your drivers earn more. Free to join: {{waitlistURL}}`,
  },
};

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const redis = getRedis();

    if (req.method === 'POST') {
      const { persona, step1, step2, name } = req.body;
      if (!persona) return res.status(400).json({ error: 'persona required' });

      const campaigns = await redis.get('sms:campaigns') || DEFAULT_CAMPAIGNS;
      campaigns[persona] = {
        name: name || campaigns[persona]?.name || persona,
        step1: step1 || campaigns[persona]?.step1 || '',
        step2: step2 || campaigns[persona]?.step2 || '',
      };
      await redis.set('sms:campaigns', campaigns);
      return res.status(200).json({ success: true, campaigns });
    }

    // GET
    const campaigns = await redis.get('sms:campaigns') || DEFAULT_CAMPAIGNS;
    return res.status(200).json({ campaigns });
  } catch (err) {
    // Redis not available — return defaults
    return res.status(200).json({ campaigns: DEFAULT_CAMPAIGNS, note: 'Using defaults (Redis not connected)' });
  }
}
