/**
 * SMS templates for sequence engine.
 * Each persona has 3 steps. Templates use {{variable}} syntax.
 */

export const TEMPLATES = {
  driver: {
    step1: `Hi {{name}}, this is Forti. We're a premium rideshare platform in Miami looking to send paid ride requests to companies like {{company}}. Free to join, add your drivers, get bookings. Interested? {{waitlistURL}} Reply STOP to opt out`,
    step2: `Hey {{name}}, following up -- Forti is launching in Miami next month with Miami Music Week. We need transportation companies to handle premium ride demand. Free for {{company}} to join: {{waitlistURL}}`,
  },
  security: {
    step1: `Hi {{name}}, this is Forti. We're an on-demand security platform in Miami looking to send paid protection gigs to companies like {{company}}. Free to join. {{waitlistURL}} Reply STOP to opt out`,
    step2: `Hey {{name}}, following up on Forti -- we send paid security gigs to companies like {{company}} in Miami. Free to join, add your guards, start getting work. {{waitlistURL}}`,
  },
  fleet: {
    step1: `Hi {{name}}, this is Forti -- a premium rideshare launching in Miami. We want to send paid ride work to {{company}}'s fleet. Free to join. Worth a quick chat? {{waitlistURL}} Reply STOP to opt out`,
    step2: `Hey {{name}}, circling back -- Forti brings premium ride demand, {{company}} brings the fleet. Your drivers earn more. Free to join: {{waitlistURL}}`,
  },
  rental: {
    step1: `Hi {{name}}, this is Forti -- a premium rideshare launching in Miami. We want to send paid ride work to {{company}}'s fleet. Free to join. Worth a quick chat? {{waitlistURL}} Reply STOP to opt out`,
    step2: `Hey {{name}}, circling back -- Forti brings premium ride demand, {{company}} brings the fleet. Your drivers earn more. Free to join: {{waitlistURL}}`,
  },
};

/**
 * Fill template variables.
 */
export function fillTemplate(template, contact, config) {
  return template
    .replace(/\{\{name\}\}/g, contact.name || 'there')
    .replace(/\{\{company\}\}/g, contact.company || 'your company')
    .replace(/\{\{waitlistURL\}\}/g, config.waitlistURL || 'ride4d.com');
}
