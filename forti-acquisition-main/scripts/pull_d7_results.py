#!/usr/bin/env python3
"""
Pull all D7 Lead Finder results, deduplicate, and export to CSV.
"""

import json
import csv
import subprocess
import time
import os

API_KEY = "8614fb3d70044ac70efa2add8ffd0173_MjIxODU1"
BASE_URL = "https://dash.d7leadfinder.com/app/api"
OUTPUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "leads")

# All search IDs from our Miami + Fort Lauderdale runs
SEARCHES = {
    # Miami - Drivers
    53901908: "limo_service_miami",
    53901910: "black_car_service_miami",
    53901911: "chauffeur_service_miami",
    53901912: "executive_transportation_miami",
    53901913: "private_car_service_miami",
    53901914: "airport_transportation_miami",
    53901916: "taxi_services_miami",
    # Miami - Security
    53901917: "security_guards_miami",
    53901918: "private_security_miami",
    53901919: "executive_protection_miami",
    53901920: "bodyguard_service_miami",
    53901921: "event_security_miami",
    # Miami - Transportation/Fleet
    53901922: "fleet_services_miami",
    53901923: "car_rental_miami",
    53901924: "bus_charter_miami",
    53901925: "airport_transfers_miami",
    # Fort Lauderdale - Round 1
    53901926: "limo_service_ftl",
    53901928: "security_guards_ftl",
    53901929: "black_car_service_ftl",
    53901930: "private_security_ftl",
    # Fort Lauderdale - Round 2
    53902356: "taxi_services_ftl",
    53902358: "car_rental_ftl",
    53902359: "airport_transfers_ftl",
    53902361: "fleet_services_ftl",
    53902362: "executive_protection_ftl",
    53902363: "bus_charter_ftl",
    # Orlando
    53902342: "limo_service_orlando",
    53902344: "security_guards_orlando",
    53902345: "taxi_services_orlando",
    53902346: "car_rental_orlando",
    # Hollywood
    53902347: "limo_service_hollywood",
    53902348: "security_guards_hollywood",
    # Homestead
    53902349: "limo_service_homestead",
    53902351: "security_guards_homestead",
    # Boca Raton
    53902352: "limo_service_boca_raton",
    53902353: "security_guards_boca_raton",
    # West Palm Beach
    53902354: "limo_service_wpb",
    53902355: "security_guards_wpb",
    53902364: "taxi_services_wpb",
    53902366: "car_rental_wpb",
    # Davie
    53902375: "limo_service_davie",
    53902376: "security_guards_davie",
    53902377: "taxi_services_davie",
    53902394: "taxi_services_davie_2",
    53902395: "car_rental_davie",
    # Coral Gables
    53902379: "limo_service_coral_gables",
    53902380: "security_guards_coral_gables",
    # Hialeah
    53902381: "limo_service_hialeah",
    53902382: "security_guards_hialeah",
    # Pompano Beach
    53902383: "limo_service_pompano",
    53902384: "security_guards_pompano",
    # Doral
    53902385: "limo_service_doral",
    53902391: "security_guards_doral",
    # Orlando - Round 2
    53902392: "car_rental_orlando_2",
    53902393: "fleet_services_orlando",
    # --- ROUND 3: Expanded keywords ---
    # Miami - More driver keywords
    53902546: "transportation_service_miami",
    53902548: "car_service_miami",
    53902549: "shuttle_service_miami",
    53902552: "valet_service_miami",
    53902560: "party_bus_miami",
    53902561: "sedan_service_miami",
    53902563: "corporate_transportation_miami",
    53902564: "medical_transportation_miami",
    53902565: "wedding_transportation_miami",
    # Miami - More security keywords
    53902566: "security_company_miami",
    53902567: "security_service_miami",
    53902568: "security_patrol_miami",
    53902569: "security_agency_miami",
    53902570: "armed_guard_miami",
    # Fort Lauderdale - More driver keywords
    53902571: "transportation_service_ftl",
    53902572: "car_service_ftl",
    53902573: "shuttle_service_ftl",
    53902575: "party_bus_ftl",
    53902576: "corporate_transportation_ftl",
    # Orlando - More driver keywords
    53902577: "transportation_service_orlando",
    53902578: "shuttle_service_orlando",
    53902579: "party_bus_orlando",
    53902580: "limo_service_orlando_2",
    53902581: "corporate_transportation_orlando",
    # Fort Lauderdale - More security keywords
    53902583: "security_company_ftl",
    53902584: "security_service_ftl",
    # Orlando - More security keywords
    53902585: "security_company_orlando",
    53902587: "security_service_orlando",
    # West Palm Beach - expanded
    53902588: "transportation_service_wpb",
    53902589: "security_company_wpb",
    # Hollywood - expanded
    53902590: "transportation_service_hollywood",
    53902591: "security_company_hollywood",
    # Boca Raton - expanded
    53902592: "car_service_boca_raton",
    # Hialeah - expanded
    53902593: "transportation_service_hialeah",
    53902606: "security_company_hialeah",
    # Davie - expanded
    53902594: "transportation_service_davie",
    53902610: "security_company_davie",
    # Orlando - more
    53902595: "car_service_orlando",
    # FTL - more
    53902596: "valet_service_ftl",
    53902605: "car_service_ftl_2",
    # Orlando - more
    53902597: "valet_service_orlando",
    # WPB - more
    53902598: "shuttle_service_wpb",
    # Pompano Beach - expanded
    53902607: "security_company_pompano",
    # Coral Gables - expanded
    53902608: "car_service_coral_gables",
    # Boca Raton - expanded
    53902609: "security_company_boca_raton",
}

# Persona mapping based on search keyword
PERSONA_MAP = {
    "limo": "driver",
    "black_car": "driver",
    "chauffeur": "driver",
    "executive_transportation": "driver",
    "private_car": "driver",
    "airport_transportation": "driver",
    "airport_transfers": "driver",
    "taxi": "driver",
    "transportation_service": "driver",
    "car_service": "driver",
    "shuttle": "driver",
    "valet": "driver",
    "party_bus": "driver",
    "sedan": "driver",
    "corporate_transportation": "driver",
    "medical_transportation": "driver",
    "wedding_transportation": "driver",
    "security": "security",
    "bodyguard": "security",
    "executive_protection": "security",
    "event_security": "security",
    "armed_guard": "security",
    "fleet": "fleet",
    "car_rental": "rental",
    "bus_charter": "fleet",
}


def get_persona(source_tag):
    for key, persona in PERSONA_MAP.items():
        if key in source_tag:
            return persona
    return "other"


def fetch_results(search_id):
    url = f"{BASE_URL}/results/?id={search_id}&key={API_KEY}"
    try:
        result = subprocess.run(
            ["curl", "-s", url],
            capture_output=True, text=True, timeout=30
        )
        data = json.loads(result.stdout)
        if isinstance(data, list):
            return data
        else:
            print(f"  Warning: Search {search_id} returned: {data}")
            return []
    except Exception as e:
        print(f"  Error fetching {search_id}: {e}")
        return []


def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    all_leads = []
    seen_emails = set()
    seen_phones = set()
    stats = {"total_raw": 0, "with_email": 0, "with_phone": 0, "duplicates_removed": 0}
    persona_counts = {}

    print("=" * 60)
    print("D7 Lead Finder — Pulling All Results")
    print("=" * 60)

    for search_id, source_tag in SEARCHES.items():
        print(f"\nFetching: {source_tag} (ID: {search_id})...")
        results = fetch_results(search_id)
        print(f"  Got {len(results)} leads")
        stats["total_raw"] += len(results)

        persona = get_persona(source_tag)

        for lead in results:
            email = (lead.get("email") or "").strip().lower()
            phone = (lead.get("phone") or "").strip()

            # Deduplicate by email and phone
            is_dupe = False
            if email and email in seen_emails:
                is_dupe = True
            if phone and phone in seen_phones:
                is_dupe = True

            if is_dupe:
                stats["duplicates_removed"] += 1
                continue

            if email:
                seen_emails.add(email)
                stats["with_email"] += 1
            if phone:
                seen_phones.add(phone)
                stats["with_phone"] += 1

            lead["source"] = source_tag
            lead["persona"] = persona
            all_leads.append(lead)

            persona_counts[persona] = persona_counts.get(persona, 0) + 1

        time.sleep(0.5)  # Be polite to the API

    # Write master CSV
    csv_path = os.path.join(OUTPUT_DIR, "forti_leads_master.csv")
    fieldnames = [
        "name", "email", "phone", "website", "category",
        "address1", "address2", "region", "zip", "country",
        "googlestars", "googlecount", "persona", "source",
        "facebook", "instagram", "twitter",
        "ig_followers", "fbcount",
    ]

    with open(csv_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(all_leads)

    # Write persona-specific CSVs
    for persona in set(lead["persona"] for lead in all_leads):
        persona_leads = [l for l in all_leads if l["persona"] == persona]
        persona_path = os.path.join(OUTPUT_DIR, f"forti_leads_{persona}.csv")
        with open(persona_path, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=fieldnames, extrasaction="ignore")
            writer.writeheader()
            writer.writerows(persona_leads)
        print(f"\n  Wrote {len(persona_leads)} {persona} leads to {persona_path}")

    # Print summary
    print("\n" + "=" * 60)
    print("SUMMARY")
    print("=" * 60)
    print(f"Total raw leads scraped:  {stats['total_raw']}")
    print(f"Duplicates removed:       {stats['duplicates_removed']}")
    print(f"Unique leads:             {len(all_leads)}")
    print(f"With email:               {stats['with_email']}")
    print(f"With phone:               {stats['with_phone']}")
    print(f"\nBy persona:")
    for persona, count in sorted(persona_counts.items()):
        print(f"  {persona}: {count}")
    print(f"\nMaster CSV: {csv_path}")
    print("=" * 60)


if __name__ == "__main__":
    main()
