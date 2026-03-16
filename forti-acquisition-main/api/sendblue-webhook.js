/**
 * SendBlue Inbound Webhook Handler
 *
 * Receives inbound messages from SendBlue when leads reply.
 * Handles: auto-responses, opt-outs, lead status updates, logging.
 *
 * Deploy to Vercel as a serverless function:
 *   /api/sendblue-webhook
 *
 * Set your SendBlue webhook URL to:
 *   https://your-vercel-app.vercel.app/api/sendblue-webhook
 */

const SENDBLUE_API_KEY = process.env.SENDBLUE_API_KEY;
const SENDBLUE_API_SECRET = process.env.SENDBLUE_API_SECRET;
const WAITLIST_URL = process.env.WAITLIST_URL || 'https://ride4d.com';

// --- Keyword detection ---

const POSITIVE_KEYWORDS = ['interested', 'yes', 'yeah', 'sure', 'tell me more', 'sign up', 'sign me up', 'how do i', 'join', 'apply', 'want to', 'count me in'];
const QUESTION_KEYWORDS = ['how much', 'pay', 'what is', 'how does', 'when', 'where', 'requirements', 'license', 'cost'];
const OPTOUT_KEYWORDS = ['stop', 'unsubscribe', 'remove', 'opt out', 'cancel', 'no thanks', 'not interested'];

function classifyMessage(content) {
  const lower = content.toLowerCase().trim();

  if (OPTOUT_KEYWORDS.some(kw => lower.includes(kw))) return 'optout';
  if (POSITIVE_KEYWORDS.some(kw => lower.includes(kw))) return 'positive';
  if (lower.includes('?') || QUESTION_KEYWORDS.some(kw => lower.includes(kw))) return 'question';
  return 'other';
}

// --- Auto-response templates ---

const RESPONSES = {
  positive: `Great to hear from you! Here's the quick signup to join Forti's founding team: ${WAITLIST_URL} — takes 30 seconds. Any questions, just text back and I'll get you sorted.`,

  question: `Great question! Forti is a premium rideshare & security platform launching in Miami. Drivers earn more per ride than Uber/Lyft, and security pros pick their own gigs. Zero cost to join. Full details + signup: ${WAITLIST_URL}`,

  optout: `You've been removed and won't receive further messages from Forti. If you change your mind, visit ${WAITLIST_URL}. Take care!`,

  other: `Thanks for the reply! If you're interested in earning more as a driver or security professional in Miami, check out Forti: ${WAITLIST_URL}. Feel free to text back with any questions.`,
};

// --- SendBlue API ---

async function sendMessage(number, content) {
  const res = await fetch('https://api.sendblue.co/api/send-message', {
    method: 'POST',
    headers: {
      'sb-api-key-id': SENDBLUE_API_KEY,
      'sb-api-secret-key': SENDBLUE_API_SECRET,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ number, content }),
  });
  return res.json();
}

// --- Logging (replace with your preferred store later) ---

function logInteraction(data) {
  // For now, log to console. In production, push to:
  // - Google Sheets via API
  // - Airtable
  // - A simple JSON file
  // - Your database of choice
  const timestamp = new Date().toISOString();
  console.log(JSON.stringify({
    timestamp,
    from: data.number,
    message: data.content,
    classification: data.classification,
    auto_response: data.autoResponse ? 'sent' : 'none',
    engagement_level: data.engagementLevel,
  }));
}

// --- Vercel serverless handler ---

module.exports = async function handler(req, res) {
  // Only accept POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { number, content, is_outbound, date_sent, media_url } = req.body;

  // Ignore outbound messages (our own sends)
  if (is_outbound) {
    return res.status(200).json({ status: 'ignored', reason: 'outbound' });
  }

  // Ignore empty messages
  if (!content || !number) {
    return res.status(200).json({ status: 'ignored', reason: 'empty' });
  }

  // Classify the inbound message
  const classification = classifyMessage(content);

  // Determine engagement level
  let engagementLevel = 'warm'; // They replied, so at minimum warm
  if (classification === 'positive') engagementLevel = 'hot';
  if (classification === 'optout') engagementLevel = 'removed';

  // Log the interaction
  logInteraction({
    number,
    content,
    classification,
    autoResponse: classification !== 'optout' || true,
    engagementLevel,
  });

  // Send auto-response
  const responseText = RESPONSES[classification];
  let sendResult = null;

  try {
    sendResult = await sendMessage(number, responseText);
  } catch (err) {
    console.error(`Failed to send auto-response to ${number}:`, err.message);
  }

  return res.status(200).json({
    status: 'processed',
    classification,
    engagement_level: engagementLevel,
    auto_response_sent: !!sendResult,
  });
};

// --- Local testing ---
// Run: node api/sendblue-webhook.js --test
if (process.argv.includes('--test')) {
  const testMessages = [
    { number: '+15551234567', content: "Yes I'm interested!", is_outbound: false },
    { number: '+15559876543', content: 'How much do drivers make?', is_outbound: false },
    { number: '+15555555555', content: 'STOP', is_outbound: false },
    { number: '+15551112222', content: 'Sounds cool tell me more', is_outbound: false },
  ];

  console.log('Testing message classification:\n');
  testMessages.forEach(msg => {
    const classification = classifyMessage(msg.content);
    console.log(`  "${msg.content}"`);
    console.log(`  → ${classification} → "${RESPONSES[classification].substring(0, 60)}..."`);
    console.log();
  });
}
