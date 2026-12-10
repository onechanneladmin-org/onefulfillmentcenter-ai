/**
 * Keep <title> and meta descriptions inside what Google shows in results
 * (~60 and ~155 characters). Applies to local fallbacks and CMS values alike,
 * so a long CMS entry cannot push a page over the limit.
 */
export const MAX_TITLE = 60;
export const MAX_DESCRIPTION = 155;

const SEPARATOR = /\s+[|–—]\s+/;

function cutAtWord(text: string, max: number): string {
  if (text.length <= max) return text;
  const slice = text.slice(0, max - 1);
  const lastSpace = slice.lastIndexOf(" ");
  const base = (lastSpace > max * 0.6 ? slice.slice(0, lastSpace) : slice).replace(/[\s,;:.\-–—|&]+$/, "");
  return `${base}…`;
}

/**
 * "Main Keyword | Secondary Phrase | Brand" -> drop middle segments first,
 * then the brand, then cut at a word boundary.
 */
export function fitTitle(title: string, max = MAX_TITLE): string {
  const clean = String(title || "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const parts = clean.split(SEPARATOR);
  while (parts.length > 2 && parts.join(" | ").length > max) {
    parts.splice(parts.length - 2, 1);
  }
  const joined = parts.join(" | ");
  if (joined.length <= max) return joined;
  return cutAtWord(parts[0], max);
}

/** Cut at the last full sentence that fits, otherwise at a word boundary. */
export function fitDescription(description: string, max = MAX_DESCRIPTION): string {
  const clean = String(description || "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const slice = clean.slice(0, max);
  const sentenceEnd = Math.max(slice.lastIndexOf(". "), slice.lastIndexOf("! "), slice.lastIndexOf("? "));
  if (sentenceEnd > max * 0.6) return slice.slice(0, sentenceEnd + 1);
  return cutAtWord(clean, max);
}
