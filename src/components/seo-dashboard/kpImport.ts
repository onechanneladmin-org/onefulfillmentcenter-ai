/** Keyword Planner CSV parsing for the dashboard import screen. Mirrors seo-research/lib/kp_csv.py so a manual
 *  import produces the same normalized rows as the scripted runs. Unknown values stay null, never 0. */

export type KpRow = {
  keyword: string; currency: string; avg: number | null; m3: string; yoy: string; comp: string; comp_idx: number | null;
  bid_low: number | null; bid_high: number | null; months: Record<string, number | null>; source_file: string;
};
export type FieldKey = "keyword" | "currency" | "avg" | "m3" | "yoy" | "comp" | "comp_idx" | "bid_low" | "bid_high";
export const FIELDS: { key: FieldKey; label: string; required?: boolean; guess: RegExp }[] = [
  { key: "keyword", label: "Keyword", required: true, guess: /^keyword$/i },
  { key: "avg", label: "Avg. monthly searches", required: true, guess: /avg\.? monthly searches|average monthly/i },
  { key: "currency", label: "Currency", guess: /^currency$/i },
  { key: "m3", label: "Three month change", guess: /three month change|3 ?month/i },
  { key: "yoy", label: "YoY change", guess: /yoy|year over year/i },
  { key: "comp", label: "Competition", guess: /^competition$/i },
  { key: "comp_idx", label: "Competition (indexed value)", guess: /competition \(index/i },
  { key: "bid_low", label: "Top of page bid (low range)", guess: /bid \(low/i },
  { key: "bid_high", label: "Top of page bid (high range)", guess: /bid \(high/i },
];
const MONTHS: Record<string, string> = { Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06", Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12" };

/** RFC 4180 CSV (quoted fields, embedded commas/newlines). Handles UTF-16 Keyword Planner downloads after decoding. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let f = ""; let q = false;
  const t = text.replace(/^﻿/, "");
  const sep = !t.includes(",") && t.includes("\t") ? "\t" : ",";
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) {
      if (ch === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch;
    } else if (ch === '"') q = true;
    else if (ch === sep) { row.push(f); f = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && t[i + 1] === "\n") i++; row.push(f); rows.push(row); row = []; f = ""; }
    else f += ch;
  }
  if (f !== "" || row.length) { row.push(f); rows.push(row); }
  return rows;
}

export const cleanKw = (k: string) => k.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').toLowerCase().replace(/\s+/g, " ").trim();
export function num(v: string | undefined): number | null {
  if (v == null) return null;
  const x = v.trim().replace(/,/g, "");
  if (x === "" || x === "--" || x === "—") return null;
  const n = Number(x);
  return Number.isFinite(n) ? n : null;
}
export const monthKey = (h: string) => { const m = h.match(/Searches:\s*([A-Z][a-z]{2})\s+(\d{4})/); return m ? `${m[2]}-${MONTHS[m[1]]}` : null; };

export type Parsed = { title: string; period: string; header: string[]; headerRow: number; body: string[][] };
export function locate(text: string): Parsed | null {
  const data = parseCsv(text);
  const hi = data.findIndex((r) => r[0]?.trim() === "Keyword");
  if (hi < 0) return null;
  return { title: hi > 0 ? data[0][0] : "", period: hi > 1 ? data[1][0] : "", header: data[hi].map((h) => h.trim()), headerRow: hi, body: data.slice(hi + 1) };
}
export function guessMapping(header: string[]): Record<FieldKey, number> {
  const m = {} as Record<FieldKey, number>;
  for (const f of FIELDS) m[f.key] = header.findIndex((h) => f.guess.test(h));
  return m;
}

export type Validation = { rows: KpRow[]; errors: string[]; dupes: string[]; skipped: number };
export function normalize(p: Parsed, map: Record<FieldKey, number>, file: string): Validation {
  const errors: string[] = []; const dupes: string[] = []; const seen = new Set<string>(); const rows: KpRow[] = []; let skipped = 0;
  if (map.keyword < 0) errors.push("No column mapped to Keyword.");
  if (map.avg < 0) errors.push("No column mapped to Avg. monthly searches.");
  const monthCols = p.header.map((h, i) => [monthKey(h), i] as const).filter(([k]) => k);
  p.body.forEach((r, j) => {
    const line = p.headerRow + j + 2;
    const raw = map.keyword >= 0 ? r[map.keyword] ?? "" : "";
    if (!raw.trim()) { skipped++; return; } // plan exports include aggregate rows with no keyword
    const k = cleanKw(raw);
    if (seen.has(k)) { dupes.push(k); return; }
    seen.add(k);
    const get = (f: FieldKey) => (map[f] >= 0 ? r[map[f]] ?? "" : "");
    for (const f of ["avg", "comp_idx", "bid_low", "bid_high"] as FieldKey[]) {
      const v = get(f).trim();
      if (v && v !== "--" && num(v) === null) errors.push(`Line ${line}: '${v}' in ${FIELDS.find((x) => x.key === f)!.label} is not a number (kept as empty)`);
    }
    const comp = get("comp").trim();
    if (comp && !/^(low|medium|high|unknown)$/i.test(comp)) errors.push(`Line ${line}: unexpected competition value '${comp}'`);
    const avg = num(get("avg")); const idx = num(get("comp_idx"));
    rows.push({
      keyword: k, currency: get("currency").trim() || "USD", avg: avg === null ? null : Math.round(avg), m3: get("m3").trim(), yoy: get("yoy").trim(), comp,
      comp_idx: idx === null ? null : Math.round(idx), bid_low: num(get("bid_low")), bid_high: num(get("bid_high")),
      months: Object.fromEntries(monthCols.map(([mk, i]) => { const v = num(r[i]); return [mk as string, v === null ? null : Math.round(v)]; })), source_file: file,
    });
  });
  return { rows, errors, dupes, skipped };
}
export const BUCKETS = new Set([0, 5, 50, 500, 5000, 50000, 500000, 5000000]);
export const volumeType = (rows: KpRow[]) => { const v = rows.map((r) => r.avg).filter((x): x is number => x !== null); return !v.length ? "unknown" : v.every((x) => BUCKETS.has(x)) ? "bucketed" : "rounded"; };

/** RFC 4180 CSV writer for exports. */
export function toCsv(head: string[], rows: (string | number | null | undefined)[][]) {
  const esc = (v: unknown) => { const x = v == null ? "" : String(v); return /[",\n]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x; };
  return [head, ...rows].map((r) => r.map(esc).join(",")).join("\n");
}
export function download(name: string, text: string, type = "text/csv") {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
  const a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
