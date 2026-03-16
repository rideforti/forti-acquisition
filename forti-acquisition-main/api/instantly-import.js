/**
 * Instantly Lead Importer
 *
 * Loads validated leads from CSV into Instantly campaigns.
 * Run locally: node api/instantly-import.js
 *
 * Prerequisites:
 *   - Campaign must exist in Instantly first (create via dashboard)
 *   - Email accounts must be connected and warming
 *   - Leads CSV must be validated (run validate_emails.py first)
 */

const fs = require('fs');
const path = require('path');

const API_KEY = process.env.INSTANTLY_API_KEY || 'ZjJlMDQ0NzYtODhmYS00OTE4LTk5NGYtNmUzYjM5NGQ2NjJjOllGbW9BaGVOWGFKSw==';
const BASE_URL = 'https://api.instantly.ai/api/v2';

// --- API helpers ---

async function instantlyFetch(endpoint, method = 'GET', body = null) {
  const opts = {
    method,
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
  };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`${BASE_URL}${endpoint}`, opts);
  return res.json();
}

// --- Campaign management ---

async function listCampaigns() {
  const data = await instantlyFetch('/campaigns');
  return data.items || [];
}

async function createCampaign(name) {
  return instantlyFetch('/campaigns', 'POST', { name });
}

// --- Lead management ---

async function addLeadsToCampaign(campaignId, leads) {
  // Instantly v2 accepts leads in batches
  // Each lead: { email, first_name, last_name, company_name, phone, custom_variables }
  const BATCH_SIZE = 100;
  let total = 0;

  for (let i = 0; i < leads.length; i += BATCH_SIZE) {
    const batch = leads.slice(i, i + BATCH_SIZE);
    const result = await instantlyFetch(`/leads`, 'POST', {
      campaign_id: campaignId,
      leads: batch,
    });
    total += batch.length;
    console.log(`  Uploaded ${total}/${leads.length} leads...`);

    // Rate limit: small pause between batches
    await new Promise(r => setTimeout(r, 500));
  }

  return total;
}

// --- CSV parser (simple, no dependencies) ---

function parseCSV(filepath) {
  const content = fs.readFileSync(filepath, 'utf-8');
  const lines = content.split('\n').filter(line => line.trim());
  const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));

  return lines.slice(1).map(line => {
    // Handle quoted fields with commas inside
    const values = [];
    let current = '';
    let inQuotes = false;
    for (const char of line) {
      if (char === '"') { inQuotes = !inQuotes; continue; }
      if (char === ',' && !inQuotes) { values.push(current.trim()); current = ''; continue; }
      current += char;
    }
    values.push(current.trim());

    const obj = {};
    headers.forEach((h, i) => { obj[h] = values[i] || ''; });
    return obj;
  });
}

// --- Transform D7 leads to Instantly format ---

function transformLead(d7Lead) {
  const nameParts = (d7Lead.name || '').split(' ');
  return {
    email: d7Lead.email,
    first_name: nameParts[0] || '',
    last_name: nameParts.slice(1).join(' ') || '',
    company_name: d7Lead.name || '',
    phone: d7Lead.phone || '',
    custom_variables: {
      persona: d7Lead.persona || '',
      source: d7Lead.source || '',
      category: d7Lead.category || '',
      city: d7Lead.address2 || '',
      state: d7Lead.region || '',
      website: d7Lead.website || '',
      google_stars: d7Lead.googlestars || '',
      google_reviews: d7Lead.googlecount || '',
    },
  };
}

// --- Main ---

async function main() {
  const args = process.argv.slice(2);

  // Usage help
  if (args.includes('--help') || args.length === 0) {
    console.log(`
Forti — Instantly Lead Importer

Usage:
  node api/instantly-import.js --list-campaigns
  node api/instantly-import.js --create-campaign "Forti Drivers - Miami"
  node api/instantly-import.js --import --campaign-id <id> --csv <path> [--persona <driver|security|rental|fleet>]

Examples:
  node api/instantly-import.js --list-campaigns
  node api/instantly-import.js --create-campaign "Forti Drivers - Sequence 1"
  node api/instantly-import.js --import --campaign-id abc123 --csv leads/forti_leads_validated.csv
  node api/instantly-import.js --import --campaign-id abc123 --csv leads/forti_leads_validated.csv --persona driver
    `);
    return;
  }

  // List campaigns
  if (args.includes('--list-campaigns')) {
    console.log('Fetching campaigns...');
    const campaigns = await listCampaigns();
    if (campaigns.length === 0) {
      console.log('No campaigns found. Create one first:');
      console.log('  node api/instantly-import.js --create-campaign "Campaign Name"');
    } else {
      campaigns.forEach(c => {
        console.log(`  ${c.id} — ${c.name} (status: ${c.status})`);
      });
    }
    return;
  }

  // Create campaign
  if (args.includes('--create-campaign')) {
    const nameIdx = args.indexOf('--create-campaign') + 1;
    const name = args[nameIdx];
    if (!name) { console.log('Error: provide a campaign name'); return; }
    console.log(`Creating campaign: "${name}"...`);
    const result = await createCampaign(name);
    console.log(`Created: ${result.id} — ${result.name}`);
    return;
  }

  // Import leads
  if (args.includes('--import')) {
    const campaignIdx = args.indexOf('--campaign-id') + 1;
    const csvIdx = args.indexOf('--csv') + 1;
    const personaIdx = args.indexOf('--persona') + 1;

    const campaignId = args[campaignIdx];
    const csvPath = args[csvIdx];
    const personaFilter = personaIdx > 0 ? args[personaIdx] : null;

    if (!campaignId || !csvPath) {
      console.log('Error: --campaign-id and --csv are required');
      return;
    }

    const fullPath = path.resolve(csvPath);
    console.log(`Loading leads from: ${fullPath}`);
    let leads = parseCSV(fullPath);
    console.log(`Parsed ${leads.length} leads from CSV`);

    // Filter by persona if specified
    if (personaFilter) {
      leads = leads.filter(l => l.persona === personaFilter);
      console.log(`Filtered to ${leads.length} ${personaFilter} leads`);
    }

    // Filter to only leads with valid email
    leads = leads.filter(l => l.email && l.email.includes('@'));
    console.log(`${leads.length} leads with valid email`);

    // Transform to Instantly format
    const instantlyLeads = leads.map(transformLead);

    console.log(`\nUploading ${instantlyLeads.length} leads to campaign ${campaignId}...`);
    const total = await addLeadsToCampaign(campaignId, instantlyLeads);
    console.log(`\nDone. ${total} leads uploaded to Instantly.`);
  }
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
