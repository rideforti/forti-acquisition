/**
 * Twilio SMS Send — Vercel Serverless Function
 * POST /api/twilio-send
 * Body: { to, message, from_number, twilio_sid, twilio_token }
 *
 * Credentials: uses env vars TWILIO_ACCOUNT_SID + TWILIO_AUTH_TOKEN if set,
 * otherwise falls back to values in the request body.
 */

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const { to, message, from_number, twilio_sid, twilio_token } = req.body;

  const accountSid = process.env.TWILIO_ACCOUNT_SID || twilio_sid;
  const authToken = process.env.TWILIO_AUTH_TOKEN || twilio_token;
  const fromNumber = from_number || process.env.TWILIO_PHONE_NUMBER;

  if (!accountSid || !authToken) {
    return res.status(400).json({ error: 'Twilio credentials required. Set env vars or pass twilio_sid + twilio_token.' });
  }
  if (!to || !message || !fromNumber) {
    return res.status(400).json({ error: 'Missing required fields: to, message, from_number' });
  }

  try {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
    const auth = Buffer.from(`${accountSid}:${authToken}`).toString('base64');

    const body = new URLSearchParams({
      To: to,
      From: fromNumber,
      Body: message,
    });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.message || 'Twilio API error',
        code: data.code,
      });
    }

    return res.status(200).json({
      success: true,
      sid: data.sid,
      to: data.to,
      status: data.status,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
