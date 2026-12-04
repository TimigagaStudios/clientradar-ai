// Private, bounded generation-time observations. Not verified business facts,
// instructions, proof of image rights, or a complete visual website review.
import type { WebsiteScan } from './_website.js';
export type SitePresentation = { version: 1; title: string | null; description: string | null; colors: string[]; accent: string | null; fonts: string[]; darkDesign: boolean | null; viewportDetected: boolean | null; https: boolean | null; platform: string | null };
const text = (value: unknown, max: number): string | null => typeof value === 'string' ? value.replace(/[\x00-\x1f\x7f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) || null : null;
const color = (value: unknown): string | null => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : null;
const flag = (value: unknown): boolean | null => typeof value === 'boolean' ? value : null;
export function sitePresentation(scan: WebsiteScan | null | undefined): SitePresentation | null {
  if (!scan) return null;
  const colors = Array.isArray(scan.colors) ? [...new Set(scan.colors.map(color).filter((item): item is string => Boolean(item)))].slice(0, 8) : [];
  const fonts = Array.isArray(scan.fonts) ? [...new Set(scan.fonts.map(item => text(item, 60)).filter((item): item is string => Boolean(item)))].slice(0, 5) : [];
  return { version: 1, title: text(scan.title, 140), description: text(scan.description, 240), colors, accent: color(scan.accent), fonts, darkDesign: flag(scan.darkDesign), viewportDetected: flag(scan.mobileReady), https: flag(scan.secure), platform: text(scan.platform, 80) };
}
