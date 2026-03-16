/**
 * Twilio Phone Numbers — Vercel Serverless Function
 * GET /api/twilio-numbers?twilio_sid=X&twilio_token=X
 *
 * Lists all phone numbers on the Twilio account.
 * Credentials: uses env vars if set, otherwise query params.
 */

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET only' });

  const { twilio_sid, twilio_token } = req.query;

  const accountSid = process.env.TWILIO_ACCOUNT_SID || twilio_sid;
  const authToken = process.env.TWILIO_AUTH_TOKEN || twilio_token;

  if (!accountSid || !authToken) {
    return res.status(400).json({ error: 'Twilio credentials required.' });
  }

  try {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/IncomingPhoneNumbers.json`;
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

    const numbers = (data.incoming_phone_numbers || []).map(n => ({
      sid: n.sid,
      number: n.phone_number,
      friendly: n.friendly_name,
      capabilities: n.capabilities,
    }));

    return res.status(200).json({ numbers });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
