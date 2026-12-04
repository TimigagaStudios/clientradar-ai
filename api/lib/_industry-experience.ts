// Versioned demo concepts. The category/template is only a design cue, never
// proof that a business provides an offering. Unknown or mismatched cases fail
// closed and keep the existing renderer. No booking or payment is enabled.
import { industryPagePlan } from './_industry-plan.js';
import type { DemoShowcaseKind, DemoStyleLevel } from './demo-ai.js';

export function industryExperience(template: string, category: unknown, level: DemoStyleLevel, kind: DemoShowcaseKind): string | null {
  if (level !== 'ultra') return null;
  const explicit: Record<string, string> = {
    salon: 'Beauty and personal care', dental: 'Dental', restaurant: 'Food and dining',
    'real-estate': 'Property and real estate', 'professional-services': 'Professional and local services',
  };
  const profile = explicit[template] || (template === 'auto' ? industryPagePlan(category).profile : '');
  if (profile === 'Beauty and personal care' && kind === 'booking') return 'beauty-visit-v1';
  if ((profile === 'Dental' || profile === 'Healthcare') && kind === 'booking') return 'health-visit-v1';
  if (profile === 'Food and dining' && kind === 'menu') return 'dining-plan-v1';
  if (profile === 'Property and real estate' && kind === 'listings') return 'property-plan-v1';
  if (profile === 'Retail and commerce' && kind === 'products') return 'retail-plan-v1';
  if (profile === 'Professional and local services' && kind === 'booking') return 'service-plan-v1';
  return null;
}
