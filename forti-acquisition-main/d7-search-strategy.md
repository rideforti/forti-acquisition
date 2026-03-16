# D7 Lead Scraper — Search Strategy
## Forti Service Provider Acquisition — Miami Market

**Goal**: 10,000–50,000+ leads across 4 target personas in Miami metro + surrounding South Florida
**Tool**: D7 Lead Finder (via Instantly)

---

## SEARCH BATCH 1: Professional Drivers & Chauffeurs (Highest Priority)

### Search 1.1 — Limo/Black Car Services
**Keywords**: limousine service, black car service, luxury car service, executive transportation, chauffeur service, private car service
**Location**: Miami, FL (25 mile radius)
**Category/Industry**: Transportation, Limousine Service, Car Service

### Search 1.2 — Rideshare & Private Drivers
**Keywords**: private driver, personal driver, rideshare driver, Uber driver, Lyft driver
**Location**: Miami, FL (25 mile radius)
**Notes**: Individual drivers are harder to find in B2B databases. Supplement with:
- Facebook Groups: "Miami Uber Drivers", "South Florida Rideshare Drivers"
- Reddit: r/uberdrivers (filter by Miami)
- These may need manual list building or a different scraping approach

### Search 1.3 — Airport & Hotel Transportation
**Keywords**: airport transportation, airport shuttle, hotel transportation, resort transportation
**Location**: Miami, FL (25 mile radius)
**Category**: Transportation, Airport Transportation

### Search 1.4 — Broader South Florida
**Repeat searches 1.1–1.3 for**:
- Fort Lauderdale, FL
- Orlando, FL
- Davie, FL
- Homestead, FL
- Hollywood, FL
- Boca Raton, FL
- West Palm Beach, FL

---

## SEARCH BATCH 2: Security Guards & Protection Personnel

### Search 2.1 — Security Companies
**Keywords**: security guard service, security company, armed security, unarmed security, security patrol, private security
**Location**: Miami, FL (25 mile radius)
**Category/Industry**: Security, Guard Services, Protection Services

### Search 2.2 — Executive Protection / Bodyguard
**Keywords**: executive protection, bodyguard service, personal protection, close protection, VIP security
**Location**: Miami, FL (25 mile radius)
**Notes**: These are the premium providers — exactly Forti's target

### Search 2.3 — Event Security
**Keywords**: event security, concert security, nightclub security, venue security
**Location**: Miami, FL (25 mile radius)
**Notes**: Great for Miami Music Week cross-sell angle

### Search 2.4 — Broader South Florida
**Repeat searches 2.1–2.3 for**: Fort Lauderdale, Orlando, Davie, Homestead, Hollywood, Boca Raton, West Palm Beach

---

## SEARCH BATCH 3: Private Transportation Companies

### Search 3.1 — Fleet Operators
**Keywords**: transportation company, fleet management, car fleet, vehicle fleet, transportation service
**Location**: Miami, FL (50 mile radius — cast wider for B2B)
**Category**: Transportation, Fleet Services

### Search 3.2 — Charter & Shuttle
**Keywords**: charter bus, shuttle service, party bus, charter transportation, corporate shuttle
**Location**: Miami, FL (50 mile radius)

---

## SEARCH BATCH 4: Rental Car Agencies

### Search 4.1 — Local Rental Agencies
**Keywords**: car rental, vehicle rental, luxury car rental, exotic car rental
**Location**: Miami, FL (25 mile radius)
**Category**: Car Rental, Vehicle Rental
**Notes**: Target independents — Enterprise/Hertz won't partner. Focus on luxury/exotic rental companies.

---

## ENRICHMENT & FILTERING

After each batch export, clean the data:

### Required Fields (keep only leads that have):
- First Name OR Company Name
- Email (valid format)
- Phone (US format, 10 digits)
- City/State matches target geography

### Remove:
- Duplicate emails or phone numbers
- Generic emails (info@, contact@, noreply@)
- Leads outside Florida
- Companies clearly outside ICP (moving companies, freight, etc.)

### Enrichment Priority:
1. **Has email + phone** → Priority outreach (email first, SMS follow-up)
2. **Has email only** → Email sequence only
3. **Has phone only** → SMS sequence only (once Twilio is live)
4. **Has neither** → Discard

---

## EXPORT FORMAT

Export CSVs with these columns (map to Instantly import):

| Column | Maps To |
|--------|---------|
| first_name | {{firstName}} |
| last_name | {{lastName}} |
| email | Primary email |
| phone | Phone for SMS |
| company_name | {{companyName}} |
| job_title | For personalization |
| city | Geographic segment |
| state | Should be FL |
| source | "d7_[search_keyword]" |
| persona | driver / security / fleet / rental |
| scraped_date | Today's date |

---

## VOLUME TARGETS BY PERSONA

| Persona | Target Leads | Priority |
|---------|-------------|----------|
| Drivers & Chauffeurs | 3,000–5,000 | Highest |
| Security Personnel | 2,000–3,000 | High |
| Transportation Companies | 500–1,000 | Medium |
| Rental Agencies | 200–500 | Lower |
| **Total** | **5,700–9,500** | — |

Scale up to 50K+ by expanding geography (all of Florida) and broadening keywords.

---

## D7 TIPS

- Run each search separately so you can track which keywords/geos produce the best leads
- Export in batches of 1,000–2,500 to keep files manageable
- Tag each batch with source info so you can measure which segment converts best
- De-duplicate across batches before importing to Instantly
- D7 credits are limited — prioritize Miami metro first, expand outward second
