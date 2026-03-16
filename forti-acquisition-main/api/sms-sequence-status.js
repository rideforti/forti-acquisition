/**
 * SMS Sequence — Status & Control
 * GET /api/sms-sequence-status — Get sequence stats, upcoming queue, and replied contacts
 * POST /api/sms-sequence-status — Update config (pause, resume, change limits)
 */

import { getRedis, KEYS } from './lib/redis.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  const redis = getRedis();

  // POST = update config
  if (req.method === 'POST') {
    const { dailyLimit, stepDelayDays, waitlistURL, paused } = req.body;
    const config = await redis.get(KEYS.config()) || {};

    if (dailyLimit !== undefined) config.dailyLimit = parseInt(dailyLimit);
    if (stepDelayDays !== undefined) config.stepDelayDays = parseInt(stepDelayDays);
    if (waitlistURL !== undefined) config.waitlistURL = waitlistURL;
    if (paused !== undefined) config.paused = paused;

    await redis.set(KEYS.config(), config);
    return res.status(200).json({ success: true, config });
  }

  // GET = status
  try {
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const config = await redis.get(KEYS.config()) || {
      dailyLimit: 100,
      stepDelayDays: 3,
      waitlistURL: 'ride4d.com',
      paused: false,
    };

    const stepDelay = config.stepDelayDays || 3;
    const totalContacts = (await redis.scard(KEYS.allContacts())) || 0;
    const totalOptouts = (await redis.scard(KEYS.optouts())) || 0;
    const todayStats = await redis.get(KEYS.stats(today)) || { sent: 0, failed: 0, skipped: 0 };

    const phones = (await redis.smembers(KEYS.allContacts())) || [];

    const breakdown = { active: 0, completed: 0, replied: 0, opted_out: 0, step0: 0, step1: 0, step2: 0 };
    const upcomingQueue = [];
    const repliedContacts = [];

    for (const phone of phones) {
      const contact = await redis.get(KEYS.contact(phone));
      if (!contact) continue;

      if (contact.status === 'active') breakdown.active++;
      else if (contact.status === 'completed') breakdown.completed++;
      else if (contact.status === 'replied') breakdown.replied++;
      else if (contact.status === 'opted_out') breakdown.opted_out++;

      const step = contact.step || 0;
      if (step === 0) breakdown.step0++;
      else if (step === 1) breakdown.step1++;
      else if (step >= 2) breakdown.step2++;

      if (contact.status === 'active') {
        let nextSendDate = null;
        let nextStep = null;

        if (step === 0) {
          nextSendDate = 'Next run';
          nextStep = 1;
        } else if (step < 2 && contact.lastSent) {
          const lastSent = new Date(contact.lastSent);
          const nextDate = new Date(lastSent);
          nextDate.setDate(nextDate.getDate() + stepDelay);
          nextSendDate = nextDate.toISOString().slice(0, 10);
          nextStep = step + 1;
        }

        if (nextSendDate) {
          upcomingQueue.push({
            phone: contact.phone, name: contact.name, company: contact.company,
            persona: contact.persona, currentStep: step, nextStep, nextSendDate, lastSent: contact.lastSent,
          });
        }
      }

      if (contact.status === 'replied' || (contact.replyText && contact.status !== 'opted_out')) {
        repliedContacts.push({
          phone: contact.phone, name: contact.name, company: contact.company,
          persona: contact.persona, replyText: contact.replyText || '',
          replyClassification: contact.replyClassification || 'other', repliedAt: contact.repliedAt || '',
        });
      }
    }

    upcomingQueue.sort((a, b) => {
      if (a.nextSendDate === 'Next run') return -1;
      if (b.nextSendDate === 'Next run') return 1;
      return a.nextSendDate.localeCompare(b.nextSendDate);
    });

    return res.status(200).json({
      config,
      stats: { totalContacts, totalOptouts, todaySent: todayStats.sent || 0, todayFailed: todayStats.failed || 0, ...breakdown },
      upcomingQueue: upcomingQueue.slice(0, 100),
      repliedContacts,
    });
  } catch (err) {
    return res.status(200).json({
      error: err.message,
      config: { dailyLimit: 100, stepDelayDays: 3, waitlistURL: 'ride4d.com', paused: false },
      stats: { totalContacts: 0, totalOptouts: 0, todaySent: 0, todayFailed: 0, active: 0, completed: 0, replied: 0, opted_out: 0, step0: 0, step1: 0, step2: 0 },
      upcomingQueue: [],
      repliedContacts: [],
    });
  }
}
