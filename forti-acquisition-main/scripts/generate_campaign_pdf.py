#!/usr/bin/env python3
"""Generate formatted PDF of Instantly email campaigns (B2B 'Paid Work' angle)."""

from fpdf import FPDF
import os

OUTPUT = os.path.join(os.path.dirname(os.path.dirname(__file__)), "Forti - Email Campaign Templates.pdf")


class CampaignPDF(FPDF):
    def header(self):
        self.set_font("Helvetica", "B", 9)
        self.set_text_color(150, 150, 150)
        self.cell(0, 8, "Forti Acquisition Engine -- Email Campaign Templates", align="R")
        self.ln(12)

    def footer(self):
        self.set_y(-15)
        self.set_font("Helvetica", "", 8)
        self.set_text_color(150, 150, 150)
        self.cell(0, 10, f"Page {self.page_no()}/{{nb}}  |  Prepared by LunoMotion", align="C")

    def campaign_title(self, title):
        self.set_font("Helvetica", "B", 18)
        self.set_text_color(30, 30, 30)
        self.cell(0, 12, title)
        self.ln(10)

    def campaign_meta(self, text):
        self.set_font("Helvetica", "", 10)
        self.set_text_color(100, 100, 100)
        self.cell(0, 6, text)
        self.ln(8)

    def step_header(self, text):
        self.ln(4)
        self.set_font("Helvetica", "B", 12)
        self.set_text_color(50, 50, 50)
        self.cell(0, 8, text)
        self.ln(8)

    def subject_line(self, subject):
        self.set_font("Helvetica", "B", 10)
        self.set_text_color(59, 130, 246)
        self.cell(0, 6, f"Subject: {subject}")
        self.ln(8)

    def email_body(self, text):
        self.set_font("Helvetica", "", 10)
        self.set_text_color(40, 40, 40)
        self.multi_cell(0, 5.5, text)
        self.ln(4)

    def divider(self):
        self.ln(4)
        self.set_draw_color(200, 200, 200)
        self.line(self.get_x(), self.get_y(), self.get_x() + self.epw, self.get_y())
        self.ln(6)

    def note_box(self, text):
        self.set_fill_color(245, 245, 245)
        self.set_font("Helvetica", "I", 9)
        self.set_text_color(80, 80, 80)
        self.multi_cell(0, 5, text, fill=True)
        self.ln(4)


def main():
    pdf = CampaignPDF()
    pdf.alias_nb_pages()
    pdf.set_auto_page_break(auto=True, margin=20)

    # ==========================================
    # TITLE PAGE
    # ==========================================
    pdf.add_page()
    pdf.ln(50)
    pdf.set_font("Helvetica", "B", 28)
    pdf.set_text_color(30, 30, 30)
    pdf.cell(0, 15, "Forti", align="C")
    pdf.ln(14)
    pdf.set_font("Helvetica", "", 16)
    pdf.set_text_color(80, 80, 80)
    pdf.cell(0, 10, "Email Campaign Templates", align="C")
    pdf.ln(8)
    pdf.set_font("Helvetica", "", 11)
    pdf.set_text_color(120, 120, 120)
    pdf.cell(0, 8, "B2B Service Provider Acquisition  |  Miami & South Florida", align="C")
    pdf.ln(6)
    pdf.set_font("Helvetica", "I", 11)
    pdf.set_text_color(59, 130, 246)
    pdf.cell(0, 8, '"We send you paid work. Free to join."', align="C")
    pdf.ln(30)
    pdf.set_font("Helvetica", "", 10)
    pdf.set_text_color(150, 150, 150)
    pdf.cell(0, 6, "Prepared by LunoMotion  |  February 2026", align="C")
    pdf.ln(6)
    pdf.cell(0, 6, "3 Campaigns  |  A/B Variants  |  3-Step Sequences", align="C")

    # ==========================================
    # CAMPAIGN 1: TRANSPORTATION COMPANIES
    # ==========================================
    pdf.add_page()
    pdf.campaign_title("Campaign 1: Transportation Companies")
    pdf.campaign_meta("Schedule: Mon-Fri, 9am-5pm EST  |  Target: Limo, taxi, shuttle, car service companies")
    pdf.campaign_meta("Load CSV: forti_leads_driver.csv  |  Persona: driver")
    pdf.divider()

    pdf.note_box("NOTE: D7 leads are companies, not individuals. Use the B2B 'paid work' angle -- we send ride requests to their team. Free for them to join.")

    pdf.step_header("Step 1 (Day 1) -- Variant A: Paid Work Hook")
    pdf.subject_line("Paid rides for {{companyName}}'s drivers -- new platform in Miami")
    pdf.email_body(
        "Hi {{firstName}},\n\n"
        "I'm reaching out because we'd like to send paid work to {{companyName}}.\n\n"
        "Forti is a premium rideshare platform launching in Miami next month -- think Uber Black, but for professional fleets like yours. We connect your drivers with high-end clients who pay premium rates.\n\n"
        "Here's how it works:\n"
        "- You sign up {{companyName}} for free\n"
        "- Add your drivers to the platform\n"
        "- We send premium ride requests directly to your team\n"
        "- Your drivers earn more per trip than Uber or Lyft\n\n"
        "We're launching with Miami Music Week in March and already have a growing waitlist of clients. We need reliable transportation providers to handle the demand.\n\n"
        "It takes 30 seconds to get your company on the list: {{waitlistURL}}\n\n"
        "Best,\n"
        "{{senderName}}\n"
        "Forti -- Premium Rides. Real Pay."
    )

    pdf.divider()
    pdf.step_header("Step 1 (Day 1) -- Variant B: Revenue Angle")
    pdf.subject_line("{{firstName}}, want more premium ride requests for your team?")
    pdf.email_body(
        "Hi {{firstName}},\n\n"
        "Quick question -- would {{companyName}} want access to a steady stream of premium ride bookings in Miami?\n\n"
        "Forti is a new platform that connects professional transportation companies with high-end clients. Your drivers, our demand. We handle the marketing and client acquisition -- you handle the rides.\n\n"
        "It's completely free to join. You sign up your company, add your drivers, and start receiving paid ride requests. No subscriptions. No hidden fees.\n\n"
        "We're building our founding provider network now for our Miami Music Week launch in March.\n\n"
        "Get {{companyName}} on the list: {{waitlistURL}}\n\n"
        "Happy to answer any questions.\n\n"
        "{{senderName}}\n"
        "Forti"
    )

    pdf.divider()
    pdf.step_header("Step 1 (Day 1) -- Variant C: Social Proof")
    pdf.subject_line("Miami transportation companies are signing up -- here's why")
    pdf.email_body(
        "{{firstName}},\n\n"
        "Transportation companies across South Florida are joining Forti -- a premium rideshare platform that sends paid ride requests directly to professional fleets.\n\n"
        "Here's what {{companyName}} gets:\n"
        "- Free signup -- no fees, no subscriptions\n"
        "- Add multiple drivers to the platform\n"
        "- Premium clientele (think Black Car, not UberX)\n"
        "- Higher per-ride earnings for your drivers\n"
        "- Miami Music Week partnership (March 2026)\n\n"
        "We're filling our founding provider network now. If {{companyName}} has drivers who want more premium work, this is worth 30 seconds.\n\n"
        "Sign up here: {{waitlistURL}}\n\n"
        "{{senderName}}\n"
        "Forti"
    )

    pdf.divider()
    pdf.step_header("Step 2 (Day 3) -- Follow-up")
    pdf.subject_line("Re: {{previousSubject}}")
    pdf.email_body(
        "Hey {{firstName}},\n\n"
        "Just bumping this up -- wanted to make sure you saw my note about Forti.\n\n"
        "Short version: we're a premium rideshare platform launching in Miami. We send paid ride requests to professional transportation companies like {{companyName}}. It's free to join, and your drivers earn more per trip.\n\n"
        "Takes 30 seconds to sign up: {{waitlistURL}}\n\n"
        "No pressure either way.\n\n"
        "{{senderName}}"
    )

    pdf.divider()
    pdf.step_header("Step 3 (Day 7) -- Breakup")
    pdf.subject_line("Should I close your file?")
    pdf.email_body(
        "{{firstName}},\n\n"
        "I've reached out a couple times about sending paid premium ride work to {{companyName}} through Forti.\n\n"
        "If the timing isn't right, totally get it. I'll close out your file.\n\n"
        "But if you're even a little curious, the signup is still open and free: {{waitlistURL}}\n\n"
        "Either way, wishing you the best.\n\n"
        "{{senderName}}"
    )

    # ==========================================
    # CAMPAIGN 2: SECURITY COMPANIES
    # ==========================================
    pdf.add_page()
    pdf.campaign_title("Campaign 2: Security Companies")
    pdf.campaign_meta("Schedule: Mon-Fri, 9am-5pm EST  |  Target: Security guard & protection companies")
    pdf.campaign_meta("Load CSV: forti_leads_security.csv  |  Persona: security")
    pdf.divider()

    pdf.note_box("NOTE: D7 leads are security firms, not individual guards. Pitch: we send paid protection gigs to their team. Free to join.")

    pdf.step_header("Step 1 (Day 1) -- Variant A: Paid Work Hook")
    pdf.subject_line("Paid security gigs for {{companyName}}'s team -- new platform in Miami")
    pdf.email_body(
        "Hi {{firstName}},\n\n"
        "I'm reaching out because we'd like to send paid security work to {{companyName}}.\n\n"
        "Forti is a premium on-demand security and rideshare platform launching in Miami. Clients book armed and unarmed protection, escort vehicles, and full security details -- all through a single app. We need professional security companies to fulfill the demand.\n\n"
        "Here's how it works:\n"
        "- Sign up {{companyName}} for free\n"
        "- Add your guards to the platform (armed and unarmed)\n"
        "- We send on-demand protection requests directly to your team\n"
        "- Better pay than traditional staffing agencies -- no middleman taking 40%+\n\n"
        "We're launching with Miami Music Week in March and need reliable security providers on the platform.\n\n"
        "Get your company on the list: {{waitlistURL}}\n\n"
        "{{senderName}}\n"
        "Forti -- Premium Protection. On Demand."
    )

    pdf.divider()
    pdf.step_header("Step 1 (Day 1) -- Variant B: Revenue Angle")
    pdf.subject_line("{{firstName}}, want more protection gigs for your team?")
    pdf.email_body(
        "Hi {{firstName}},\n\n"
        "If {{companyName}} provides security services in the Miami area, I want to put something on your radar.\n\n"
        "Forti is a new on-demand protection platform -- clients book armed or unarmed security, escort vehicles, even full detail teams, all from an app. Think Uber meets executive protection.\n\n"
        "We send the gigs directly to you. No bidding. No staffing agency taking a cut. Your guards, our premium clients.\n\n"
        "It's completely free for {{companyName}} to join. Sign up, add your guards, and start receiving paid work.\n\n"
        "We're building our founding security network now for our March launch.\n\n"
        "Interested? Sign up here: {{waitlistURL}}\n\n"
        "{{senderName}}\n"
        "Forti"
    )

    pdf.divider()
    pdf.step_header("Step 2 (Day 3) -- Follow-up")
    pdf.subject_line("Re: {{previousSubject}}")
    pdf.email_body(
        "{{firstName}},\n\n"
        "Following up on my note about Forti -- we're actively building our security provider network in Miami.\n\n"
        "We send paid protection gigs directly to companies like {{companyName}}. Armed and unarmed. Free to join. Your guards, our demand.\n\n"
        "Worth a look: {{waitlistURL}}\n\n"
        "{{senderName}}"
    )

    pdf.divider()
    pdf.step_header("Step 3 (Day 7) -- Breakup")
    pdf.subject_line("Last note from me")
    pdf.email_body(
        "{{firstName}},\n\n"
        "Sent a couple messages about sending paid security work to {{companyName}} through Forti -- sounds like the timing might not be right.\n\n"
        "If things change, the signup is here (free): {{waitlistURL}}\n\n"
        "All the best.\n\n"
        "{{senderName}}"
    )

    # ==========================================
    # CAMPAIGN 3: FLEET & RENTAL PARTNERS
    # ==========================================
    pdf.add_page()
    pdf.campaign_title("Campaign 3: Fleet & Rental Partners")
    pdf.campaign_meta("Schedule: Mon-Fri, 9am-5pm EST  |  Target: Fleet operators, car rental, bus charter companies")
    pdf.campaign_meta("Load CSV: forti_leads_fleet.csv + forti_leads_rental.csv  |  Persona: fleet, rental")
    pdf.divider()

    pdf.note_box("NOTE: Larger companies with multiple vehicles. Partnership angle -- one company = multiple drivers/vehicles on the platform.")

    pdf.step_header("Step 1 (Day 1)")
    pdf.subject_line("Partnership opportunity for {{companyName}} -- Miami launch")
    pdf.email_body(
        "Hi {{firstName}},\n\n"
        "I'm reaching out from Forti -- a premium rideshare and security platform launching in Miami in March 2026.\n\n"
        "We're looking for fleet partners who want more paid work for their vehicles and drivers. Here's the pitch: your fleet, our demand. We handle the bookings, marketing, and premium clientele -- your drivers earn more per trip.\n\n"
        "It's free for {{companyName}} to join. You sign up, add your drivers and vehicles, and we start sending premium ride requests your way.\n\n"
        "We already have a confirmed partnership with Miami Music Week and a growing waitlist of high-end clients.\n\n"
        "Would you be open to a quick conversation about how this could work for {{companyName}}?\n\n"
        "{{senderName}}\n"
        "Forti -- Premium Rides. Real Pay."
    )

    pdf.divider()
    pdf.step_header("Step 2 (Day 4) -- Follow-up")
    pdf.subject_line("Re: Partnership opportunity for {{companyName}}")
    pdf.email_body(
        "Hi {{firstName}},\n\n"
        "Just circling back on my note about a potential partnership between {{companyName}} and Forti.\n\n"
        "Short version: we bring premium ride demand, you bring the fleet. Your drivers earn more. Free for your company to join.\n\n"
        "Worth a 10-minute call?\n\n"
        "{{senderName}}"
    )

    pdf.divider()
    pdf.step_header("Step 3 (Day 8) -- Breakup")
    pdf.subject_line("Last note about Forti x {{companyName}}")
    pdf.email_body(
        "{{firstName}},\n\n"
        "I'll keep this short -- Forti is launching in Miami next month and we're looking for fleet partners to send paid work to.\n\n"
        "If the timing isn't right, no worries. But if you want to explore it: {{waitlistURL}}\n\n"
        "{{senderName}}"
    )

    # ==========================================
    # VARIABLES REFERENCE
    # ==========================================
    pdf.add_page()
    pdf.campaign_title("Template Variables Reference")
    pdf.divider()

    pdf.set_font("Helvetica", "B", 10)
    pdf.set_text_color(40, 40, 40)

    variables = [
        ("{{firstName}}", "Contact name from D7 data. Falls back to blank if missing."),
        ("{{companyName}}", "Business name from D7. Used in ALL campaigns (B2B angle)."),
        ("{{waitlistURL}}", "Forti waitlist signup link. Confirm with client: ride4d.com or 4d.com"),
        ("{{senderName}}", "Sending email account name. Match to Instantly mailbox profile."),
        ("{{previousSubject}}", "Auto-populated by Instantly for follow-up threading."),
    ]

    for var, desc in variables:
        pdf.set_font("Helvetica", "B", 10)
        pdf.set_text_color(59, 130, 246)
        pdf.cell(50, 7, var)
        pdf.set_font("Helvetica", "", 10)
        pdf.set_text_color(60, 60, 60)
        pdf.cell(0, 7, desc)
        pdf.ln(8)

    pdf.ln(10)
    pdf.campaign_title("Compliance Notes")
    pdf.divider()

    notes = [
        "All emails must include a CAN-SPAM compliant unsubscribe link (Instantly handles this automatically).",
        "A physical mailing address is required in the footer (use Forti's or LunoMotion's address).",
        "Never exceed Instantly's warming schedule send limits.",
        "SPF, DKIM, and DMARC must be configured on all sending domains before warming begins.",
        "A/B testing: run all variants simultaneously, measure open rate + reply rate, kill underperformers after 200 sends.",
    ]

    pdf.set_font("Helvetica", "", 10)
    pdf.set_text_color(40, 40, 40)
    for note in notes:
        pdf.cell(6, 6, "- ")
        pdf.multi_cell(0, 6, note)
        pdf.ln(2)

    pdf.ln(10)
    pdf.campaign_title("Key Messaging Points")
    pdf.divider()

    points = [
        "Lead with 'paid work' -- we send ride/security requests to their team.",
        "FREE to join -- no fees, no subscriptions, no hidden costs.",
        "Companies sign up and add multiple drivers/guards to the platform.",
        "Premium clients -- Miami Music Week partnership, high-end clientele.",
        "Better earnings -- more per trip than Uber/Lyft, no staffing agency cut.",
        "Both B2B companies AND individual providers welcome on the platform.",
    ]

    pdf.set_font("Helvetica", "", 10)
    pdf.set_text_color(40, 40, 40)
    for point in points:
        pdf.cell(6, 6, "- ")
        pdf.multi_cell(0, 6, point)
        pdf.ln(2)

    # Save
    pdf.output(OUTPUT)
    print(f"PDF saved: {OUTPUT}")


if __name__ == "__main__":
    main()
