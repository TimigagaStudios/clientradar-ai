// Private, bounded notes from an already-read HTML response. These are
// untrusted cues, not verified facts, instructions or reuse permission.
// Nothing here sends page text to a model, contacts the site or runs scripts.
import { createHash } from 'node:crypto';
import { withoutBlocks } from './_site-map.js';
export type PageResearch = { version: 1; digest: string; snippets: string[]; images: number; forms: number; links: number };
const decode = (text: string) => text.replace(/&#(?:x([0-9a-f]{1,6})|([0-9]{1,7}));/gi, (_match, hex: string, decimal: string) => {
  const value = Number.parseInt(hex || decimal, hex ? 16 : 10);
  return value > 0 && value <= 0x10ffff && !(value >= 0xd800 && value <= 0xdfff) ? String.fromCodePoint(value) : ' ';
}).replace(/&amp;/gi, '&').replace(/&nbsp;/gi, ' ').replace(/&apos;/gi, "'").replace(/&quot;/gi, '"').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>');

// Remove form contents from snippets in addition to scripts and other blocks.
// CSS-hidden ancestors cannot reliably be detected without a browser.
function withoutForms(html: string): string {
  const lower = html.toLowerCase(); const out: string[] = []; let cursor = 0;
  while (cursor < html.length) {
    const start = lower.indexOf('<form', cursor);
    if (start < 0) { out.push(html.slice(cursor)); break; }
    const next = lower[start + 5];
    if (next && !/[\s>]/.test(next)) { out.push(html.slice(cursor, start + 5)); cursor = start + 5; continue; }
    out.push(html.slice(cursor, start));
    const end = lower.indexOf('</form', start + 5); if (end < 0) break;
    const close = lower.indexOf('>', end + 6); if (close < 0) break;
    cursor = close + 1;
  }
  return out.join('');
}
const count = (html: string, tag: string, limit: number) => {
  let total = 0;
  for (const _match of html.matchAll(new RegExp(`<${tag}\\b`, 'gi'))) { total += 1; if (total >= limit) break; }
  return total;
};
export function researchReadPage(text: string): PageResearch {
  const bounded = text.slice(0, 524288);
  const html = withoutBlocks(bounded); const visible = withoutForms(html); const lower = visible.toLowerCase();
  const snippets: string[] = []; let cursor = 0; let examined = 0;
  while (cursor < visible.length && examined < 30 && snippets.length < 2) {
    const start = lower.indexOf('<p', cursor); if (start < 0) break;
    const next = lower[start + 2];
    if (next && !/[\s>]/.test(next)) { cursor = start + 2; continue; }
    examined += 1; const openEnd = lower.indexOf('>', start + 2);
    if (openEnd < 0 || openEnd - start > 1024) break;
    const close = lower.indexOf('</p', openEnd + 1);
    if (close < 0 || close - openEnd > 2048 || !/^\s*>/.test(lower.slice(close + 3, close + 13))) break;
    const attrs = lower.slice(start, openEnd + 1);
    const value = decode(visible.slice(openEnd + 1, close).replace(/<[^>]*>/g, ' ')).replace(/[\x00-\x1f\x7f]/g, ' ').replace(/\s+/g, ' ').trim();
    // Conservative minimization; these filters cannot guarantee absence of PII.
    if (!/\bhidden\b|aria-hidden\s*=\s*["']?true|display\s*:\s*none|visibility\s*:\s*hidden/.test(attrs) && value.length >= 30 && !/@|https?:\/\/|www\.|\b(?:password|passcode|secret|token|credit card|medical record)\b/i.test(value) && !/(?:\d[\s().+-]*){7,}/.test(value)) {
      const excerpt = value.slice(0, 180); if (!snippets.includes(excerpt)) snippets.push(excerpt);
    }
    cursor = close + 3;
  }
  return { version: 1, digest: createHash('sha256').update(bounded, 'utf8').digest('hex'), snippets, images: count(html, 'img', 50), forms: count(html, 'form', 10), links: count(html, 'a', 100) };
}
