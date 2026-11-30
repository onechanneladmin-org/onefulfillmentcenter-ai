/** One keyword in the consolidated database (compact field names keep the JSON small). */
export type Kw = {
  k: string; // keyword
  v: string; // Keyword Planner volume range
  n: number | null; // Keyword Planner export value (bucket)
  m3: string; // 3-month change
  yoy: string; // year-over-year change
  c: string; // Google Ads competition
  bl: number | null; // top-of-page bid low
  bh: number | null; // top-of-page bid high
  cl: string; // cluster
  tp: string; // topic
  i: string; // primary intent
  i2: string; // secondary intent
  r: string; // keyword role
  s: number; // opportunity score
  t: string; // tier
  p: string; // recommended page
  x: string; // exclusion reason
  src: string; // source exports
  nd: string; // near-duplicate of
};

export type Stats = { raw: number; unique: number; exports: number; relevant: number; tier1: number; tier2: number; tier3: number; tier4: number; separate: number; excluded: number; near_dups: number; multi: number };
export type Cluster = { cluster: string; total: number; commercial: number; tier1: number; tier2: number; high_demand: number; head: string; head_vol: string; page: string; primary: string; avg_bid: number };
export type PageMapRow = {
  key: string; page: string; url: string; purpose: string; customer: string; primary: string; volume: string; vol: number | null; secondary: string; longtail: string;
  questions: string; clusters: string; semantic: string; intent: string; intent2: string; cpc: string; comp: string; ranking: string; competitor_urls: string;
  improvements: string; score: number | null; cann: string; kw_count: number;
};
export type NewPage = { name: string; url: string; primary: string; volume: string; competition: string; bid_range: string; intent: string; customer: string; competitors: string; content: string; links: string; priority: string; kw_count: number };
export type BlogRow = { title: string; keyword: string; volume: string; competition: string; related: string; intent: string; problem: string; page: string; cta: string; priority: string };
export type CannibalRow = { conflict: string; pages: string; at_risk: number; decision: string; assignment: string };
export type CompAnalysis = { name: string; domain: string; positioning: string; shared: string; lacks: string; terms: string; comparison: string; blogs: string; serp: string; not_found: string; source: string };
export type GapRow = { theme: string; ofc: string; yes: number; partial: number; none: number; commercial: number; t12: number; top: string; assessment: string };
export type KwGap = { keyword: string; volume: string; competition: string; bid_range: string; intent: string; score: number; tier: string; page: string };
export type GeoRow = { k: string; v: string; n: number | null; bh: number | null; bl: number | null; c: string; loc: string; status: string; s: number };
export type RoadmapRow = { step: number; stage: string; workstream: string; action: string; owner: string; kpi: string };
export type SourceRow = { file: string; group: string; location: string; language: string; date: string; tool: string };

export type SiteUrl = { url: string; path: string; type: string; status: string; title: string; h1: string; words: number | null; schema: string; primary: string; issue: string; flag: string };
export type SerpRow = { keyword: string; position: number; url: string; domain: string; page_type: string; paa: string; local_pack: string; rewards: string };
export type SerpGapRow = { keyword: string; volume: string; competition: string; bid_range: string; top1: string; others: string; [site: string]: string };
export type GapNote = { n: number; keywords: string; why: string; winning: string; page_type: string; action: string; difficulty: string };
export type OnPage = { page: string; url: string; primary: string; title: string; title_len: number; meta: string; meta_len: number; h1: string; structure: string; primary_placement: string; secondary_placement: string; entities: string; sections: string; faq: string; links: string; references: string; alt: string; schema: string; cta: string };
export type LinkRow = { n: number; source: string; destination: string; anchor: string; reason: string };
export type Competitor = { name: string; domain: string; positioning: string; industries: string; patterns: string; not_found: string; claims: string; [service: string]: string };

export type SeoBundle = {
  stats: Stats; clusters: Cluster[]; pagemap: PageMapRow[]; top50: Kw[]; longtail: Kw[]; bids: Kw[]; notarget: Kw[]; scatter: Kw[];
  newpages: NewPage[]; blog: BlogRow[]; cannibal: CannibalRow[]; companalysis: CompAnalysis[]; compmatrix: { themes: string[]; rows: (string)[][] };
  gaps: GapRow[]; kwgap: KwGap[]; geo: GeoRow[]; roadmap: RoadmapRow[]; sources: SourceRow[];
  competitors: Competitor[]; serp: SerpRow[]; site: SiteUrl[]; onpage: OnPage[]; links: LinkRow[]; gap: SerpGapRow[]; gapnotes: GapNote[];
};
