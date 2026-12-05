// Public, versioned industry presentation switches. The switch is a design
// cue only; it is never evidence of a business's actual services or claims.
export type IndustryVisual = { id: string; experience: string; kind: string; label: string };
const visuals: IndustryVisual[] = [
  { id: 'beauty-editorial-v1', experience: 'beauty-visit-v1', kind: 'booking', label: 'Beauty editorial' },
  { id: 'health-guide-v1', experience: 'health-visit-v1', kind: 'booking', label: 'Health information guide' },
  { id: 'dining-menu-v1', experience: 'dining-plan-v1', kind: 'menu', label: 'Dining menu' },
  { id: 'property-feature-v1', experience: 'property-plan-v1', kind: 'listings', label: 'Property feature' },
  { id: 'retail-storefront-v1', experience: 'retail-plan-v1', kind: 'products', label: 'Retail storefront' },
  { id: 'service-studio-v1', experience: 'service-plan-v1', kind: 'booking', label: 'Professional services studio' },
];
export function visualForExperience(experience: unknown): string | null {
  return visuals.find(item => item.experience === experience)?.id || null;
}
export function readIndustryVisual(id: unknown, experience: unknown, kind: unknown, level: unknown): IndustryVisual | null {
  if (level !== 'ultra') return null;
  return visuals.find(item => item.id === id && item.experience === experience && item.kind === kind) || null;
}
