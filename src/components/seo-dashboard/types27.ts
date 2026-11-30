/** 2027 research data (built by seo-research/2027/build_2027.py into /public/seo-dashboard/). */

/** One keyword. Compact keys keep the 17k-row download small. Null = not available (never zero-filled). */
export type Kw27 = {
  k: string; // keyword
  n: number | null; // Keyword Planner avg. monthly searches (rounded average, or bucket value when vt = "b")
  vt: "r" | "b"; // r = rounded average with monthly values, b = bucketed range (account had no spend)
  v: string; // display volume
  m3: string; yoy: string; // 3-month / YoY change as exported
  c: string; // Google Ads competition (paid, not organic difficulty)
  ci: number | null; // competition index 0-100
  bl: number | null; bh: number | null; // top-of-page bid low / high (USD)
  cur?: string;
  mo?: (number | null)[]; // 12 monthly searches, oldest first (latest run)
  ru: number; // index into research.run_names of the run the metrics come from
  h?: [number, number | null][]; // history: [run index, avg] when the keyword appears in >1 run
  cat: string; cl: string; // category (brief's 10 + returns) and service cluster
  i: string; ir?: string; i2?: string; // intent (4 types), raw rule intent, secondary intent
  fs: "TOFU" | "MOFU" | "BOFU"; kt: string; sd: string; geo: string;
  s: number; sp: number; pr: string; // raw score /100 (KD unscored), provisional score, priority class
  sc?: [number, null, number, number, number]; // points: intent /30, KD /25 (null), volume /20, relevance /15, conversion /10
  p: string; pn?: string; u: string; // recommended page key / name / existing OFC URL
  x: string; note?: string; val: boolean; lt: boolean; src?: string[]; geo_status?: string;
};

export type Seed27 = {
  id: string; keyword: string; category: string; status: string; sources: string[]; notes: string; created: string; updated: string;
  metrics: { n: number | null; v: string; c: string; bh: number | null; runs: string[] } | null; ideas: number; computed_status: string;
};
export type Run27 = {
  id: string; name: string; collected: string; created_at: string; period: string; location: string; language: string; network: string; currency: string;
  source: string; method: string; volume_type: string; seeds: string[]; files: { file: string; export: string; rows: number; seeds: string[]; category?: string }[];
  counts: { raw_rows: number; unique_keywords: number }; errors: string[]; status: string; notes: string; validated: number; gaps: number;
};
export type Pillar27 = {
  pillar: string; page: string; page_name: string; url: string; primary: string; primary_v: string; total: number; volume: number; high: number;
  supporting: { k: string; v: string; pr: string }[]; questions: string[]; blogs: { id: string; title: string; month: string; action: string }[];
  coverage_mapped: number; coverage_content: number; links: string[];
};
export type Blog27 = {
  id: string; pillar: string; title: string; h1: string; format: string; primary: string; n: number | null; v: string; cluster_volume: number; kw_count: number;
  secondary: string[]; longtail: string[]; intent: string; fs: string; difficulty: null; comp: string; ci: number | null; refs: string[]; gap: string;
  words: string; words_basis: string; h2: string[]; faqs: string[]; links: { service: string; service_name: string; siblings: { id: string; title: string }[]; pricing: boolean };
  page: string; action: string; existing_url: string; score: number; status: string; month: string; publish_date: string;
};
export type Gap27 = {
  type: string; keyword: string; competitor: string; competitor_url: string; ofc_url: string; n: number | null; v: string; kd: null; intent: string; fs: string;
  cat: string; rel: number; action: string; prio: number; pclass: string; why: string;
};
export type CompRow27 = { keyword: string; domain: string; competitor: string; tracked: boolean; url: string; pos: number; n: number | null; v: string; kd: null; traffic: null; intent: string; ofc_pos: number | null; gap: string };
export type CompProfile27 = {
  name: string; domain: string; positioning: string; source: string; services?: string[]; customers?: string[]; industries?: string[];
  pages?: { url: string; title_or_topic?: string; page_type?: string }[]; has_page?: Record<string, string>; blog_categories?: string[];
  posts?: { url: string; title: string }[]; formats?: string[]; linking?: string; notes?: string;
};
export type Research27 = {
  stats: {
    discovered: number; validated: number; longtail: number; high: number; medium_high: number; gaps: number; missing: number; mapped: number; blog: number; blog_new: number;
    clusters: number; excluded: number; separate: number; seeds_2027: number; seeds_2027_with_data: number; seeds_total: number; rounded: number; pages_to_optimize: number;
    last_update: string; built: string;
  };
  runs: Run27[]; run_names: string[]; seeds: Seed27[]; categories: string[]; pillars: Pillar27[]; blog: Blog27[]; gaps: Gap27[]; blocked_gaps: Record<string, string>;
  comp_rows: CompRow27[]; comp_profiles: CompProfile27[]; longtail: { seed: string; total: number; groups: Record<string, string[]> }[];
  integrations: { name: string; status: string; detail: string }[]; score_model: { weights: Record<string, number>; kd_available: boolean; note: string };
};

export const BLOG_STATUSES = ["Researching", "Approved", "Brief ready", "Writing", "Review", "Published", "Updating"] as const;
export const SEED_STATUSES = ["", "Queued for expansion", "Researched", "Paused", "Rejected"] as const;
export const PRIORITIES = ["High", "Medium-high", "Medium", "Low", "Very low", "Separate list", "Excluded"] as const;
