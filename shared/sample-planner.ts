// Versioned public presentation, never a live booking or commerce integration.
export const SAMPLE_PLANNER_VERSION = 'sample-planner-v2';
export type SamplePlanner = {
  kind: string; mode: 'visit' | 'collection' | 'project'; selection: string;
  heading: string; description: string; limit: string; collectionLabel?: string;
};
const configurations: Record<string, SamplePlanner> = {
  'beauty-visit-v1': {kind:'booking',mode:'visit',selection:'Example service',heading:'Plan an illustrative visit',description:'Choose a sample service and optional preferences, then review your example plan.',limit:'No availability is checked, appointment booked, information sent or payment taken. Do not enter personal or health information.'},
  'health-visit-v1': {kind:'booking',mode:'visit',selection:'Example visit type',heading:'Explore an illustrative visit',description:'Choose an example visit and optional preferences. This is not a medical service.',limit:'No clinical advice, availability check, appointment, information send or payment is provided. Do not enter personal or health information.'},
  'property-plan-v1': {kind:'listings',mode:'visit',selection:'Example property',heading:'Plan an illustrative viewing',description:'Choose an example listing and optional preferences, then review the example.',limit:'No listing or availability is verified, enquiry sent or viewing scheduled. Do not enter personal information.'},
  'dining-plan-v1': {kind:'menu',mode:'collection',selection:'Example menu item',heading:'Create an illustrative dining plan',description:'Add example menu items and a party size, then review a sample plan.',limit:'No table is reserved, order sent, price calculated or payment taken. Do not enter personal information.',collectionLabel:'Sample menu selections'},
  'retail-plan-v1': {kind:'products',mode:'collection',selection:'Example product',heading:'Build an illustrative basket',description:'Add example products and quantities, then review a sample basket.',limit:'No stock is checked, order placed, price calculated or payment taken. Do not enter personal information.',collectionLabel:'Sample basket'},
  'service-plan-v1': {kind:'booking',mode:'project',selection:'Example service',heading:'Outline an illustrative project',description:'Choose a sample service and a planning stage, then review the example.',limit:'No request is sent, quotation provided or agreement made. Do not enter personal or confidential information.'},
};
export function samplePlanner(experience: unknown, kind: unknown, level: unknown, version: unknown): SamplePlanner | null {
  if (level !== 'ultra' || version !== SAMPLE_PLANNER_VERSION || typeof experience !== 'string' || !Object.prototype.hasOwnProperty.call(configurations,experience)) return null;
  const config = configurations[experience];
  return config.kind === kind ? config : null;
}
