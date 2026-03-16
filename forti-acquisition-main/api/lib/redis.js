/**
 * Shared Redis client for SMS sequence engine.
 * Requires UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN env vars.
 */

import { Redis } from '@upstash/redis';

let redis = null;

export function getRedis() {
  if (!redis) {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;

    if (!url || !token) {
      throw new Error('Upstash Redis not configured. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN env vars.');
    }

    redis = new Redis({ url, token });
  }
  return redis;
}

// Key helpers
export const KEYS = {
  contact: (phone) => `sms:contact:${phone.replace(/\D/g, '')}`,
  config: () => 'sms:config',
  stats: (date) => `sms:stats:${date}`,
  allContacts: () => 'sms:contacts',  // Redis SET of all phone numbers
  optouts: () => 'sms:optouts',       // Redis SET of opted-out numbers
};
