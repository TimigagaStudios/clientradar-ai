// A record of human review, not a factual verification or permission to send.
export const MANUAL_DEMO_REVIEW_VERSION = 1;
export const MANUAL_DEMO_REVIEW_CHECKS = [
  { id: 'identity_contact', label: 'I reviewed the business identity and contact details against available sources, noting anything unconfirmed.' },
  { id: 'claims_content', label: 'I reviewed claims, services, prices and sample wording, noting anything unconfirmed.' },
  { id: 'imagery_rights', label: 'I reviewed the images and their usage permissions, noting any unresolved rights.' },
  { id: 'layout_navigation', label: 'I inspected the pages and navigation at both a narrow and a wide screen size.' },
  { id: 'interaction_privacy', label: 'I tried the sample interactions and reviewed what does and does not send or collect information.' },
  { id: 'legibility_keyboard', label: 'I reviewed legibility and basic keyboard navigation; I understand this is not a complete accessibility audit.' },
] as const;
