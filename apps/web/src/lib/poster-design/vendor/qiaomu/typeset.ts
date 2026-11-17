/**
 * The pairing a cover uses: one display face for the title (and badge) and one calm face for everything else.
 * Ponder ships English templates only, so the pairing is chosen in templates.ts from the Latin catalog fonts.
 */
export interface Resolved { title?: string; body?: string; titleBold: boolean; /** Best title/body families that are not installed yet. */ missing: string[] }

/** The pairing the template builders read while they build. Set by the view just before `build`, cleared right after. */
let active: Resolved | undefined;
export function usePairing(r: Resolved | undefined): void { active = r; }
const GENERIC = new Set(['sans-serif', 'serif']);
/** Swaps the generic family a builder asked for with the paired one. Monospace and explicit families are left alone. */
export function typeFor(role: string | undefined, family: string | undefined, weight: string | undefined): { fontFamily?: string; fontWeight?: string } {
  if (!active || !family || !GENERIC.has(family)) return {};
  const display = role === 'title' || role === 'badge';
  const face = display ? active.title : active.body;
  if (!face) return {};
  return { fontFamily: face, ...(display && !active.titleBold && (weight === 'bold' || weight === '700') ? { fontWeight: 'normal' } : {}) };
}
/** Family the title is measured with, so wrapping decisions match what is drawn. */
export const titleFace = (): string => (active?.title ? `"${active.title}"` : 'sans-serif');
