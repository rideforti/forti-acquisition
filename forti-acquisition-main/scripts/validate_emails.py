#!/usr/bin/env python3
"""
Email validation for Forti leads.

Level 1: Format validation (regex)
Level 2: MX record lookup (does the domain accept email?)
Level 3: Catch-all / disposable domain detection

Outputs:
  - leads/forti_leads_validated.csv  (only valid emails)
  - leads/forti_leads_phone_only.csv (no email but has phone — for SMS only)
  - leads/forti_leads_invalid.csv    (bad emails — for review)
"""

import csv
import re
import subprocess
import os
import json
from collections import defaultdict

INPUT_CSV = os.path.join(os.path.dirname(os.path.dirname(__file__)), "leads", "forti_leads_master.csv")
OUTPUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "leads")

# Common disposable / spam-trap domains
DISPOSABLE_DOMAINS = {
    "mailinator.com", "guerrillamail.com", "tempmail.com", "throwaway.email",
    "yopmail.com", "sharklasers.com", "guerrillamailblock.com", "grr.la",
    "dispostable.com", "mailnesia.com", "trashmail.com", "10minutemail.com",
    "temp-mail.org", "fakeinbox.com", "maildrop.cc",
}

# Generic emails that are unlikely to reach a decision-maker
GENERIC_PREFIXES = {
    "info", "contact", "admin", "support", "help", "sales", "hello",
    "office", "mail", "noreply", "no-reply", "webmaster", "postmaster",
}

# Email format regex
EMAIL_REGEX = re.compile(
    r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
)


def check_format(email):
    """Basic format validation."""
    if not email or not EMAIL_REGEX.match(email):
        return False, "invalid_format"
    return True, "ok"


def get_domain(email):
    return email.split("@")[1].lower()


def check_mx_records(domain):
    """Check if domain has MX records (can receive email)."""
    try:
        result = subprocess.run(
            ["dig", "+short", "MX", domain],
            capture_output=True, text=True, timeout=5
        )
        mx_output = result.stdout.strip()
        if mx_output and not mx_output.startswith(";"):
            return True, "has_mx"

        # Fallback: check for A record (some domains accept email via A record)
        result_a = subprocess.run(
            ["dig", "+short", "A", domain],
            capture_output=True, text=True, timeout=5
        )
        if result_a.stdout.strip():
            return True, "has_a_record"

        return False, "no_mx"
    except Exception:
        return False, "dns_error"


def check_disposable(domain):
    """Check if domain is a known disposable email service."""
    if domain in DISPOSABLE_DOMAINS:
        return False, "disposable"
    return True, "ok"


def check_generic(email):
    """Flag generic emails (info@, contact@, etc.)."""
    prefix = email.split("@")[0].lower()
    if prefix in GENERIC_PREFIXES:
        return "generic"
    return "personal"


def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    if not os.path.exists(INPUT_CSV):
        print(f"Error: {INPUT_CSV} not found. Run pull_d7_results.py first.")
        return

    # Read all leads
    with open(INPUT_CSV, "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        all_leads = list(reader)

    print("=" * 60)
    print("Email Validation — Forti Leads")
    print("=" * 60)
    print(f"Total leads loaded: {len(all_leads)}")

    validated = []
    phone_only = []
    invalid = []

    stats = defaultdict(int)
    mx_cache = {}  # Cache MX lookups by domain

    for i, lead in enumerate(all_leads):
        email = (lead.get("email") or "").strip().lower()
        phone = (lead.get("phone") or "").strip()

        if not email:
            if phone:
                lead["email_status"] = "no_email"
                phone_only.append(lead)
                stats["no_email_has_phone"] += 1
            else:
                stats["no_email_no_phone"] += 1
            continue

        # Level 1: Format check
        fmt_ok, fmt_reason = check_format(email)
        if not fmt_ok:
            lead["email_status"] = fmt_reason
            invalid.append(lead)
            stats["invalid_format"] += 1
            continue

        domain = get_domain(email)

        # Level 2: Disposable domain check
        disp_ok, disp_reason = check_disposable(domain)
        if not disp_ok:
            lead["email_status"] = disp_reason
            invalid.append(lead)
            stats["disposable"] += 1
            continue

        # Level 3: MX record check (cached per domain)
        if domain not in mx_cache:
            mx_ok, mx_reason = check_mx_records(domain)
            mx_cache[domain] = (mx_ok, mx_reason)
        else:
            mx_ok, mx_reason = mx_cache[domain]

        if not mx_ok:
            lead["email_status"] = mx_reason
            invalid.append(lead)
            stats["no_mx"] += 1
            continue

        # Passed all checks
        email_type = check_generic(email)
        lead["email_status"] = f"valid_{email_type}"
        lead["email_type"] = email_type
        validated.append(lead)
        stats[f"valid_{email_type}"] += 1

        # Progress indicator
        if (i + 1) % 500 == 0:
            print(f"  Processed {i + 1}/{len(all_leads)} leads... ({len(mx_cache)} domains checked)")

    # Determine fieldnames
    fieldnames = [
        "name", "email", "phone", "website", "category",
        "address1", "address2", "region", "zip", "country",
        "googlestars", "googlecount", "persona", "source",
        "facebook", "instagram", "twitter",
        "ig_followers", "fbcount",
        "email_status", "email_type",
    ]

    # Write validated leads
    validated_path = os.path.join(OUTPUT_DIR, "forti_leads_validated.csv")
    with open(validated_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(validated)

    # Write phone-only leads
    phone_path = os.path.join(OUTPUT_DIR, "forti_leads_phone_only.csv")
    with open(phone_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(phone_only)

    # Write invalid leads
    invalid_path = os.path.join(OUTPUT_DIR, "forti_leads_invalid.csv")
    with open(invalid_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(invalid)

    # Summary
    print("\n" + "=" * 60)
    print("VALIDATION SUMMARY")
    print("=" * 60)
    print(f"Total leads processed:     {len(all_leads)}")
    print(f"")
    print(f"VALID emails:              {len(validated)}")
    print(f"  - Personal emails:       {stats['valid_personal']}")
    print(f"  - Generic (info@, etc):  {stats['valid_generic']}")
    print(f"")
    print(f"Phone only (no email):     {len(phone_only)}")
    print(f"")
    print(f"INVALID / removed:         {len(invalid)}")
    print(f"  - Bad format:            {stats['invalid_format']}")
    print(f"  - No MX records:         {stats['no_mx']}")
    print(f"  - Disposable domain:     {stats['disposable']}")
    print(f"  - No email or phone:     {stats['no_email_no_phone']}")
    print(f"")
    print(f"Unique domains checked:    {len(mx_cache)}")
    print(f"")
    print(f"Output files:")
    print(f"  Valid:      {validated_path}")
    print(f"  Phone only: {phone_path}")
    print(f"  Invalid:    {invalid_path}")
    print("=" * 60)


if __name__ == "__main__":
    main()
