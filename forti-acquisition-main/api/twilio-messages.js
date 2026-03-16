/**
 * Twilio Messages — Vercel Serverless Function
 * GET /api/twilio-messages?twilio_sid=X&twilio_token=X&from_number=X&limit=50
 *
 * Fetches recent messages from Twilio. Can filter by from_number.
 * Credentials: uses env vars if set, otherwise query params.
 */

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET only' });

  const { twilio_sid, twilio_token, from_number, to_number, limit = '50' } = req.query;

  const accountSid = process.env.TWILIO_ACCOUNT_SID || twilio_sid;
  const authToken = process.env.TWILIO_AUTH_TOKEN || twilio_token;

  if (!accountSid || !authToken) {
    return res.status(400).json({ error: 'Twilio credentials required.' });
  }

  try {
    let url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json?PageSize=${limit}`;
    if (from_number) url += `&From=${encodeURIComponent(from_number)}`;
    if (to_number) url += `&To=${encodeURIComponent(to_number)}`;

    const auth = Buffer.from(`${accountSid}:${authToken}`).toString('base64');

    const response = await fetch(url, {
      headers: { 'Authorization': `Basic ${auth}` },
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.message || 'Twilio API error',
        code: data.code,
      });
    }

    const messages = (data.messages || []).map(m => ({
      sid: m.sid,
      to: m.to,
      from: m.from,
      body: m.body,
      status: m.status,
      direction: m.direction,
      date: m.date_sent || m.date_created,
    }));

    return res.status(200).json({ messages, total: messages.length });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
