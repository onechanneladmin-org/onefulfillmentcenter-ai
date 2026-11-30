"use client";

import { useEffect, useMemo, useState } from "react";
import s from "./SeoDashboard.module.css";
import { HBarChart, Scatter } from "./charts";
import type { Kw, SeoBundle } from "./types";
import { BlogTab, Competitors27Tab, GapsTab, HistoryTab, ImportTab, Keywords27Tab, LongtailTab, PillarsTab, SeedsTab, Summary27 } from "./Research2027";

const TABS = [
  ["overview", "Overview"],
  ["research", "Keyword research 2027"],
  ["seeds", "Seeds"],
  ["longtail", "Long-tail explorer"],
  ["comp27", "Competitor analysis"],
  ["gaps", "Gap analysis"],
  ["pillars", "Topic clusters"],
  ["blog", "Blog planner 2027"],
  ["import", "KP import"],
  ["history", "Research history"],
  ["keywords", "Keyword database (Nov 27)"],
  ["clusters", "Clusters"],
  ["pagemap", "Page map"],
  ["competitors", "Competitors & gaps"],
  ["serp", "Google results"],
  ["site", "Site audit"],
  ["plan", "Action plan"],
] as const;
type TabId = (typeof TABS)[number][0];

const TIERS = ["Tier 1", "Tier 2", "Tier 3", "Tier 4", "Separate list", "Do not target"];
const TIER_LABEL: Record<string, string> = { "Tier 1": "Tier 1 · high-priority commercial", "Tier 2": "Tier 2 · strong supporting", "Tier 3": "Tier 3 · long-tail / low demand", "Tier 4": "Tier 4 · informational", "Separate list": "Separate list · software & brands", "Do not target": "Do not target · off-topic" };
const TIER_COLOR: Record<string, string> = { "Tier 1": "#0f766e", "Tier 2": "#2f6fb3", "Tier 3": "#b7791f", "Tier 4": "#8a95a1", "Separate list": "#a78bfa", "Do not target": "#d0d6dc" };
const TIER_CLS: Record<string, string> = { "Tier 1": s.t1, "Tier 2": s.t2, "Tier 3": s.t3, "Tier 4": s.t4, "Separate list": s.t4, "Do not target": s.ex };

const money = (v: number | null | undefined) => (v == null ? "—" : `$${v.toFixed(2)}`);
const dash = (v: unknown) => (v === null || v === undefined || v === "" ? "—" : String(v));
const fmt = (n: number) => n.toLocaleString("en-US");
const priCls = (p: string) => { const x = String(p).toLowerCase(); return x.startsWith("high") ? s.high : x.startsWith("cond") || x.includes("verify") || x.includes("needs") ? s.part : ""; };
const covCls = (v: string) => (v === "Yes" ? s.yes : v === "No" ? s.no : s.part);

function Pill({ text, cls }: { text: string; cls?: string }) {
  return <span className={`${s.pill} ${cls || ""}`}>{text || "—"}</span>;
}

export default function SeoDashboard({ data }: { data: SeoBundle }) {
  const [tab, setTab] = useState<TabId>("overview");
  useEffect(() => {
    const sync = () => {
      const h = window.location.hash.replace("#", "") as TabId;
      if (TABS.some(([id]) => id === h)) setTab(h);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const go = (id: TabId) => { setTab(id); history.replaceState(null, "", `#${id}`); };
  const st = data.stats;
  const page1 = data.gap.filter((g) => !String(g.onefulfillcenter).startsWith("Not")).length;

  return (
    <div className={s.root}>
      <div className={s.wrap}>
        <header className={s.header}>
          <span className={s.eyebrow}>Internal · SEO keyword strategy · 28 Nov 2026 · United States</span>
          <h1 className={s.h1}>OneFulfillCenter SEO Intelligence</h1>
          <p className={s.lede}>
            {fmt(st.unique)} unique keywords from {st.exports} Google Keyword Planner exports. <b>{fmt(st.relevant)}</b> are relevant to OneFulfillCenter,
            <b> {fmt(st.tier1)}</b> are Tier 1 commercial opportunities, and OneFulfillCenter is on page 1 for <b>{page1}</b> of the {data.gap.length} keywords checked on Google.
          </p>
          <p className={s.muted}>
            Measured: search volume ranges, trends, Google Ads competition and bids (Keyword Planner) and Google page-1 results (snapshot, 27 Nov 2026).
            Analyst classification: intent, clusters, relevance, ranking feasibility, scores and page mapping. Keyword difficulty and organic rankings are not available (Ahrefs not connected).
          </p>
        </header>

        <nav className={s.tabs} role="tablist" aria-label="Dashboard sections">
          {TABS.map(([id, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} className={`${s.tab} ${tab === id ? s.tabActive : ""}`} onClick={() => go(id)}>{label}</button>
          ))}
        </nav>

        {tab === "overview" && <Overview data={data} />}
        {tab === "research" && <Keywords27Tab />}
        {tab === "seeds" && <SeedsTab />}
        {tab === "longtail" && <LongtailTab />}
        {tab === "comp27" && <Competitors27Tab />}
        {tab === "gaps" && <GapsTab />}
        {tab === "pillars" && <PillarsTab />}
        {tab === "blog" && <BlogTab />}
        {tab === "import" && <ImportTab />}
        {tab === "history" && <HistoryTab />}
        {tab === "keywords" && <KeywordDb data={data} />}
        {tab === "clusters" && <Clusters data={data} />}
        {tab === "pagemap" && <PageMapTab data={data} />}
        {tab === "competitors" && <CompetitorsTab data={data} />}
        {tab === "serp" && <SerpTab data={data} />}
        {tab === "site" && <SiteTab data={data} />}
        {tab === "plan" && <PlanTab data={data} />}

        <details className={`${s.card} ${s.details}`}>
          <summary>How this was researched</summary>
          <ul className={`${s.list} ${s.muted}`}>
            <li>{st.exports} Keyword Planner exports ({fmt(st.raw)} rows) consolidated into {fmt(st.unique)} unique keywords. {fmt(st.near_dups)} near-duplicates (plurals, word order) are linked, not removed; {fmt(st.multi)} keywords appeared in more than one service export.</li>
            <li>Volumes are ranges because the Ads account has no recent spend (100–1K, 1K–10K, …). Google Ads competition is paid competition, not organic difficulty.</li>
            <li>Opportunity score = 25% business relevance + 25% commercial intent + 20% search demand + 20% ranking feasibility (estimate from who ranks today) + 10% conversion potential, each out of 10.</li>
            <li>Off-topic keywords (jobs, self-storage, distributors, liquidation, other countries, company names, unrelated assembly work and similar) stay in the database with a reason and can never reach a tier.</li>
            <li>Sources: {data.sources.map((x) => `${x.group} (${x.language}, ${x.date})`).join(" · ")}.</li>
          </ul>
        </details>
      </div>
    </div>
  );
}

/* ---------------- Overview ---------------- */

function Overview({ data }: { data: SeoBundle }) {
  const st = data.stats;
  const tierBars = [
    { label: "Tier 1", value: st.tier1, color: TIER_COLOR["Tier 1"] },
    { label: "Tier 2", value: st.tier2, color: TIER_COLOR["Tier 2"] },
    { label: "Tier 3", value: st.tier3, color: TIER_COLOR["Tier 3"] },
    { label: "Tier 4", value: st.tier4, color: TIER_COLOR["Tier 4"] },
    { label: "Separate list", value: st.separate, color: TIER_COLOR["Separate list"] },
    { label: "Do not target", value: st.excluded, color: TIER_COLOR["Do not target"] },
  ];
  const svc = data.clusters.filter((c) => !["Off-topic", "Competitor brands", "Software and technology"].includes(c.cluster)).sort((a, b) => b.tier1 + b.tier2 - (a.tier1 + a.tier2));
  const topBid = [...data.bids].sort((a, b) => (b.bh ?? 0) - (a.bh ?? 0))[0];
  const offtopicTop = data.notarget.slice(0, 3).map((k) => `“${k.k}” (${k.v})`).join(", ");
  const opening = data.gaps.filter((g) => g.assessment.startsWith("Opportunity") && g.theme !== "Blog / resources").map((g) => g.theme);
  const missing = data.gaps.filter((g) => g.assessment.startsWith("Content gap")).map((g) => g.theme);
  return (
    <section className={s.section}>
      <Summary27 />
      <h2 className={s.h2}>Round 4 strategy (27 Nov 2026 exports)</h2>
      <div className={s.kpis}>
        <Kpi label="Unique keywords analyzed" value={fmt(st.unique)} note={`${fmt(st.raw)} rows from ${st.exports} Keyword Planner exports`} />
        <Kpi label="Relevant to OneFulfillCenter" value={fmt(st.relevant)} note={`${fmt(st.excluded)} off-topic kept with a reason`} />
        <Kpi label="Tier 1 commercial keywords" value={fmt(st.tier1)} note={`Plus ${fmt(st.tier2)} Tier 2 supporting keywords`} />
        <Kpi label="Page-1 rankings today" value={`${data.gap.filter((g) => !String(g.onefulfillcenter).startsWith("Not")).length} / ${data.gap.length}`} note="Keywords checked on Google US" bad />
      </div>

      <div className={s.card}>
        <h2 className={s.h2}>What the data says</h2>
        <ul className={s.findings}>
          <li>Most of the {fmt(st.unique)} Keyword Planner ideas are not buyers of a 3PL: {fmt(st.excluded)} are off-topic, including the biggest-volume ones such as {offtopicTop}. Volume alone would point the site at the wrong audience.</li>
          <li>The richest commercial clusters are {svc.slice(0, 4).map((c) => `${c.cluster} (${c.tier1 + c.tier2} Tier 1–2)`).join(", ")}.</li>
          <li>Each service page now has one primary keyword chosen from the data. The homepage moves to “3pl services” and stops competing with the ecommerce page.</li>
          {topBid && <li>The highest bid on a relevant commercial keyword is “{topBid.k}” ({money(topBid.bl)}–{money(topBid.bh)}, {topBid.v} searches/mo). High bids mean advertisers convert these searches into customers.</li>}
          {!!opening.length && <li>Openings where few of the 10 competitors have a dedicated page: {opening.join(", ")}. OneFulfillCenter already has these pages.</li>}
          {!!missing.length && <li>Page types competitors have and OneFulfillCenter lacks: {missing.join(", ")}.</li>}
        </ul>
      </div>

      <div className={s.grid2}>
        <div className={s.card}>
          <h2 className={s.h2}>Keywords by priority tier</h2>
          <HBarChart bars={tierBars} label="Keyword count per tier" format={(v) => fmt(v)} />
        </div>
        <div className={s.card}>
          <h2 className={s.h2}>Tier 1–2 keywords by cluster</h2>
          <div className={s.legend}><span><i className={s.swatch} style={{ background: "#0f766e", opacity: 0.3 }} />Tier 1 + Tier 2</span><span><i className={s.swatch} style={{ background: "#0f766e" }} />Tier 1</span></div>
          <HBarChart bars={svc.map((c) => ({ label: c.cluster, value: c.tier1 + c.tier2, overlay: c.tier1 }))} label="Tier 1 and 2 keywords per cluster" />
        </div>
      </div>

      <div className={s.card}>
        <h2 className={s.h2}>Opportunity score against ad value</h2>
        <p className={s.muted}>The 600 highest-scoring Tier 1, 2 and 4 keywords. Higher = better opportunity; further right = advertisers pay more per click; bigger dots have more searches. Point at a dot for details.</p>
        <div className={s.legend}>{["Tier 1", "Tier 2", "Tier 4"].map((t) => <span key={t}><i className={s.swatch} style={{ background: TIER_COLOR[t] }} />{t}</span>)}</div>
        <Scatter
          label="Scatter of opportunity score against high top-of-page bid"
          xLabel="Top-of-page bid, high range (USD)" yLabel="Score" xFormat={(v) => `$${v}`}
          dots={data.scatter.filter((k) => k.bh != null).map((k) => ({
            id: k.k, x: k.bh as number, y: k.s, r: (k.n ?? 0) >= 5000 ? 7 : (k.n ?? 0) >= 500 ? 5.5 : 4, color: TIER_COLOR[k.t] || "#8a95a1",
            lines: [k.k, `${k.v} searches/mo · ${k.t} · score ${k.s}`, `Bids ${money(k.bl)} – ${money(k.bh)} · ${k.c || "—"} competition`, `${k.cl} → ${k.p}`],
          }))}
        />
      </div>

      <div className={s.card}>
        <h2 className={s.h2}>Top 50 commercial keyword opportunities</h2>
        <p className={s.muted}>Ranked by opportunity score, one per near-duplicate group. Low-volume keywords can rank high when intent and relevance are strong.</p>
        <KwTable rows={data.top50} rank />
      </div>
    </section>
  );
}

function Kpi({ label, value, note, bad }: { label: string; value: string; note: string; bad?: boolean }) {
  return (
    <div className={s.card}>
      <span className={s.muted}>{label}</span>
      <span className={`${s.kpiValue} ${bad ? s.kpiBad : ""}`}>{value}</span>
      <span className={s.muted}>{note}</span>
    </div>
  );
}

function KwTable({ rows, rank, full }: { rows: Kw[]; rank?: boolean; full?: boolean }) {
  return (
    <div className={s.tableWrap}>
      <table className={s.table}>
        <thead>
          <tr>
            {rank && <th className={s.num}>#</th>}
            <th>Keyword</th><th>Searches / mo</th>{full && <><th>3-mo</th><th>YoY</th></>}<th>Ads competition</th><th className={s.num}>Bid low</th><th className={s.num}>Bid high</th>
            <th>Intent</th>{full && <th>2nd intent</th>}<th>Cluster</th>{full && <th>Role</th>}<th className={s.num}>Score</th><th>Tier</th><th>Recommended page</th>{full && <><th>Near-duplicate of</th><th>Exclusion reason</th><th>Source exports</th></>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.k}>
              {rank && <td className={s.num}>{i + 1}</td>}
              <td className={s.kw}>{r.k}</td><td>{r.v}</td>{full && <><td>{dash(r.m3)}</td><td>{dash(r.yoy)}</td></>}<td>{dash(r.c)}</td>
              <td className={s.num}>{money(r.bl)}</td><td className={s.num}>{money(r.bh)}</td><td>{r.i}</td>{full && <td>{dash(r.i2)}</td>}<td>{r.cl}</td>{full && <td>{r.r}</td>}
              <td className={s.num}>{r.s.toFixed(2)}</td><td><Pill text={r.t} cls={TIER_CLS[r.t]} /></td><td>{r.p}</td>
              {full && <><td>{dash(r.nd)}</td><td className={s.wrapCell}>{dash(r.x)}</td><td className={s.wrapCell}>{r.src}</td></>}
            </tr>
          ))}
          {!rows.length && <tr><td colSpan={20}>No keywords match these filters.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------- Keyword database ---------------- */

function KeywordDb({ data }: { data: SeoBundle }) {
  const [rows, setRows] = useState<Kw[] | null>(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [tier, setTier] = useState("relevant");
  const [cluster, setCluster] = useState("");
  const [intent, setIntent] = useState("");
  const [page, setPage] = useState("");
  const [min, setMin] = useState("0");
  const [sort, setSort] = useState<"s" | "n" | "bh" | "k">("s");
  useEffect(() => {
    fetch("/seo-dashboard/master-keywords.json").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then(setRows).catch(() => setErr("The keyword database failed to load. Reload the page to try again."));
  }, []);
  const opts = useMemo(() => {
    const u = (f: (k: Kw) => string) => (rows ? [...new Set(rows.map(f))].filter(Boolean).sort() : []);
    return { clusters: u((k) => k.cl), intents: u((k) => k.i), pages: u((k) => k.p) };
  }, [rows]);
  const filtered = useMemo(() => {
    if (!rows) return [];
    const n = q.trim().toLowerCase(), m = Number(min);
    const r = rows.filter((k) => (!n || k.k.includes(n)) && (tier === "" || (tier === "relevant" ? k.t !== "Do not target" : k.t === tier)) && (!cluster || k.cl === cluster) && (!intent || k.i === intent) && (!page || k.p === page) && (k.n ?? 0) >= m);
    return [...r].sort((a, b) => (sort === "k" ? a.k.localeCompare(b.k) : ((b[sort] as number) ?? -1) - ((a[sort] as number) ?? -1)));
  }, [rows, q, tier, cluster, intent, page, min, sort]);
  return (
    <section className={s.section}>
      <div className={s.card}>
        <h2 className={s.h2}>Master keyword database</h2>
        <p className={s.muted}>All {fmt(data.stats.unique)} consolidated keywords with Keyword Planner metrics, intent, cluster, score, tier and recommended page. Off-topic keywords are hidden by default; choose “All keywords” to see them with their exclusion reason.</p>
        <div className={s.controls}>
          <label className={s.label} htmlFor="db-q">Search<input id="db-q" className={s.input} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. prep center, kitting" /></label>
          <label className={s.label} htmlFor="db-tier">Tier
            <select id="db-tier" className={s.select} value={tier} onChange={(e) => setTier(e.target.value)}>
              <option value="relevant">All except off-topic</option><option value="">All keywords</option>{TIERS.map((t) => <option key={t} value={t}>{TIER_LABEL[t]}</option>)}
            </select>
          </label>
          <Select id="db-cluster" label="Cluster" value={cluster} onChange={setCluster} options={opts.clusters} all="All clusters" />
          <Select id="db-intent" label="Intent" value={intent} onChange={setIntent} options={opts.intents} all="All intents" />
          <Select id="db-page" label="Recommended page" value={page} onChange={setPage} options={opts.pages} all="All pages" />
          <label className={s.label} htmlFor="db-min">Minimum searches
            <select id="db-min" className={s.select} value={min} onChange={(e) => setMin(e.target.value)}>
              <option value="0">Any</option><option value="50">10–100+</option><option value="500">100–1K+</option><option value="5000">1K–10K+</option><option value="50000">10K–100K+</option>
            </select>
          </label>
          <label className={s.label} htmlFor="db-sort">Sort by
            <select id="db-sort" className={s.select} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
              <option value="s">Opportunity score</option><option value="n">Search volume</option><option value="bh">Top bid (high)</option><option value="k">Keyword A–Z</option>
            </select>
          </label>
        </div>
        {err && <p className={s.note}>{err}</p>}
        {!rows && !err && <p className={s.muted}>Loading {fmt(data.stats.unique)} keywords…</p>}
        {rows && <p className={s.muted}>{fmt(filtered.length)} of {fmt(rows.length)} keywords match{filtered.length > 400 ? " · showing the first 400" : ""}</p>}
        {rows && <KwTable rows={filtered.slice(0, 400)} full />}
      </div>
    </section>
  );
}

function Select({ id, label, value, onChange, options, all }: { id: string; label: string; value: string; onChange: (v: string) => void; options: string[]; all?: string }) {
  return (
    <label className={s.label} htmlFor={id}>{label}
      <select id={id} className={s.select} value={value} onChange={(e) => onChange(e.target.value)}>
        {all !== undefined && <option value="">{all}</option>}
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}

function SimpleTable<T extends Record<string, unknown>>({ cols, rows, keyField, pill }: { cols: [string, string, string?][]; rows: T[]; keyField: string; pill?: string }) {
  return (
    <div className={s.tableWrap}>
      <table className={s.table}>
        <thead><tr>{cols.map(([k, l]) => <th key={k}>{l}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, idx) => (
            <tr key={String(r[keyField] ?? idx)}>
              {cols.map(([k, , cls]) => <td key={k} className={cls}>{k === pill ? <Pill text={String(r[k])} cls={priCls(String(r[k]))} /> : dash(r[k])}</td>)}
            </tr>
          ))}
          {!rows.length && <tr><td colSpan={cols.length}>Nothing matches these filters.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------- Clusters ---------------- */

function Clusters({ data }: { data: SeoBundle }) {
  const rows = [...data.clusters].sort((a, b) => b.tier1 + b.tier2 - (a.tier1 + a.tier2));
  const svc = rows.filter((c) => !["Off-topic", "Competitor brands", "Software and technology"].includes(c.cluster));
  return (
    <section className={s.section}>
      <div className={s.grid2}>
        <div className={s.card}>
          <h2 className={s.h2}>Commercial keywords per cluster</h2>
          <p className={s.muted}>Transactional, commercial, local and comparison keywords in each cluster.</p>
          <HBarChart bars={svc.filter((c) => c.cluster !== "Informational logistics topics").sort((a, b) => b.commercial - a.commercial).map((c) => ({ label: c.cluster, value: c.commercial }))} label="Commercial keywords per cluster" color="#2f6fb3" />
        </div>
        <div className={s.card}>
          <h2 className={s.h2}>Average top bid by cluster</h2>
          <p className={s.muted}>Mean high top-of-page bid across keywords with bid data.</p>
          <HBarChart bars={[...svc].sort((a, b) => b.avg_bid - a.avg_bid).map((c) => ({ label: c.cluster, value: c.avg_bid }))} label="Average high bid per cluster" format={(v) => `$${v.toFixed(2)}`} color="#b7791f" />
        </div>
      </div>
      <div className={s.card}>
        <h2 className={s.h2}>Keyword clusters</h2>
        <p className={s.muted}>The head term is the cluster&rsquo;s highest-volume keyword; the primary keyword is what the mapped page targets. They differ when the head term has the wrong intent (often definitional or job-seeker searches).</p>
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead><tr><th>Cluster</th><th className={s.num}>Keywords</th><th className={s.num}>Commercial</th><th className={s.num}>Tier 1</th><th className={s.num}>Tier 2</th><th className={s.num}>100+ searches/mo</th><th>Head term</th><th>Primary keyword</th><th>Mapped page</th><th className={s.num}>Avg high bid</th></tr></thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.cluster}>
                  <td className={s.kw}>{c.cluster}</td><td className={s.num}>{fmt(c.total)}</td><td className={s.num}>{fmt(c.commercial)}</td><td className={s.num}>{c.tier1}</td><td className={s.num}>{c.tier2}</td><td className={s.num}>{c.high_demand}</td>
                  <td>{c.head} ({c.head_vol})</td><td>{dash(c.primary)}</td><td>{c.page}</td><td className={s.num}>{money(c.avg_bid)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Page map ---------------- */

function PageMapTab({ data }: { data: SeoBundle }) {
  const [pick, setPick] = useState(data.pagemap[0]?.page || "");
  const p = data.pagemap.find((x) => x.page === pick);
  const op = data.onpage.find((x) => x.page === pick);
  return (
    <section className={s.section}>
      <div className={s.card}>
        <h2 className={s.h2}>One primary keyword per page</h2>
        <p className={s.muted}>Primary keywords come from the consolidated Keyword Planner data; CPC is the top-of-page bid range. Current ranking is the Google page-1 snapshot (27 Nov 2026) where the keyword was checked.</p>
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead><tr><th>Page</th><th>Primary keyword</th><th>Searches / mo</th><th>CPC range</th><th>Ads competition</th><th>Intent</th><th className={s.num}>Score</th><th className={s.num}>Keywords mapped</th><th>Current ranking</th><th>Cannibalisation watch</th></tr></thead>
            <tbody>
              {data.pagemap.map((r) => (
                <tr key={r.key}><td className={s.kw}>{r.page}</td><td>{r.primary}</td><td>{r.volume}</td><td>{r.cpc}</td><td>{r.comp}</td><td>{r.intent}{r.intent2 ? ` (+ ${r.intent2})` : ""}</td><td className={s.num}>{dash(r.score)}</td><td className={s.num}>{r.kw_count}</td><td className={s.wrapCell}>{r.ranking}</td><td>{dash(r.cann)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className={s.card}>
        <h2 className={s.h2}>Page detail</h2>
        <div className={s.controls}><Select id="pm-page" label="Page" value={pick} onChange={setPick} options={data.pagemap.map((x) => x.page)} /></div>
        {p && (
          <dl className={s.dl}>
            <dt>URL</dt><dd>{p.url}</dd>
            <dt>Purpose</dt><dd>{p.purpose}</dd>
            <dt>Target customer</dt><dd>{p.customer}</dd>
            <dt>Primary keyword</dt><dd>{p.primary} <span className={s.chip}>{p.volume}</span> <span className={s.chip}>{p.cpc}</span></dd>
            <dt>Secondary keywords</dt><dd>{dash(p.secondary)}</dd>
            <dt>Long-tail keywords</dt><dd>{dash(p.longtail)}</dd>
            <dt>Question keywords (blog support)</dt><dd>{dash(p.questions)}</dd>
            <dt>Related clusters</dt><dd>{p.clusters}</dd>
            <dt>Related semantic terms</dt><dd>{p.semantic}</dd>
            <dt>Competitor ranking / page URLs</dt><dd>{dash(p.competitor_urls)}</dd>
            <dt>Recommended content improvements</dt><dd>{p.improvements}</dd>
            {op && <>
              <dt>Suggested SEO title</dt><dd>{op.title} <span className={s.chip}>{op.title_len} chars</span></dd>
              <dt>Suggested meta description</dt><dd>{op.meta} <span className={s.chip}>{op.meta_len} chars</span></dd>
              <dt>Suggested H1</dt><dd>{op.h1}</dd>
              <dt>H2 / H3 outline</dt><dd><ul className={s.list}>{op.structure.split("|").map((x) => x.trim()).filter(Boolean).map((x) => <li key={x}>{x}</li>)}</ul></dd>
              <dt>Schema</dt><dd>{op.schema}</dd>
            </>}
          </dl>
        )}
        {op && p && op.primary !== p.primary && <p className={s.muted}>The title, meta and H1 suggestions were written for “{op.primary}” in the first round; adjust them to the updated primary keyword “{p.primary}”.</p>}
      </div>

      <div className={s.card}>
        <h2 className={s.h2}>Keyword cannibalisation decisions</h2>
        <SimpleTable cols={[["conflict", "Overlap", s.kw], ["pages", "Pages", s.wrapCell], ["at_risk", "Commercial keywords at risk"], ["decision", "Decision"], ["assignment", "Assignment & reasoning", s.wrapCell]]} rows={data.cannibal} keyField="conflict" />
      </div>
      <div className={s.card}>
        <h2 className={s.h2}>Internal links to add</h2>
        <SimpleTable cols={[["source", "From"], ["destination", "To"], ["anchor", "Anchor text"], ["reason", "Why", s.wrapCell]]} rows={data.links} keyField="n" />
      </div>
    </section>
  );
}

/* ---------------- Competitors & gaps ---------------- */

const GAP_SITES: [string, string][] = [
  ["onefulfillcenter", "OneFulfillCenter"], ["flowspace", "Flowspace"], ["stord", "Stord"], ["shipbob", "ShipBob"], ["shipmonk", "ShipMonk"], ["dcl", "DCL"],
  ["ryder", "Ryder"], ["saddle_creek", "Saddle Creek"], ["red_stag", "Red Stag"], ["amz_prep", "AMZ Prep"], ["prep_prime", "Prep Prime"],
];

function CompetitorsTab({ data }: { data: SeoBundle }) {
  const [pick, setPick] = useState(data.companalysis[0]?.name || "");
  const c = data.companalysis.find((x) => x.name === pick);
  const m = data.compmatrix;
  return (
    <section className={s.section}>
      <div className={s.card}>
        <h2 className={s.h2}>Service and page coverage: OneFulfillCenter vs 10 competitors</h2>
        <p className={s.muted}>From each competitor&rsquo;s sitemap and pages (27 Nov 2026). This is page coverage, not organic rankings: organic ranking data is not available.</p>
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead><tr><th>Competitor</th>{m.themes.map((t) => <th key={t}>{t}</th>)}</tr></thead>
            <tbody>
              <tr><td className={s.kw}>OneFulfillCenter</td>{data.gaps.map((g) => <td key={g.theme}><Pill text={g.ofc.startsWith("Yes") ? "Yes" : "No"} cls={g.ofc.startsWith("Yes") ? s.yes : s.no} /></td>)}</tr>
              {m.rows.map((r) => <tr key={r[0]}><td className={s.kw}>{r[0]}</td>{r.slice(1).map((v, i) => <td key={i}><Pill text={v} cls={covCls(v)} /></td>)}</tr>)}
            </tbody>
          </table>
        </div>
      </div>

      <div className={s.card}>
        <h2 className={s.h2}>Keyword gap by service and page type</h2>
        <SimpleTable cols={[["theme", "Service / page type", s.kw], ["ofc", "OneFulfillCenter"], ["yes", "Competitors with a page"], ["partial", "Blog/partial only"], ["commercial", "Commercial keywords"], ["t12", "Tier 1–2"], ["top", "Top keywords (KP range)", s.wrapCell], ["assessment", "Assessment", s.wrapCell]]} rows={data.gaps} keyField="theme" />
      </div>

      <div className={s.card}>
        <h2 className={s.h2}>Competitor profile</h2>
        <div className={s.controls}><Select id="ca-pick" label="Competitor" value={pick} onChange={setPick} options={data.companalysis.map((x) => x.name)} /></div>
        {c && (
          <dl className={s.dl}>
            <dt>Domain</dt><dd>{c.domain}</dd>
            <dt>Positioning</dt><dd>{c.positioning}</dd>
            <dt>Shared service clusters</dt><dd>{dash(c.shared)}</dd>
            <dt>Page types OneFulfillCenter lacks</dt><dd>{dash(c.lacks)}</dd>
            <dt>Commercial terms in their titles</dt><dd>{dash(c.terms)}</dd>
            <dt>Comparison pages</dt><dd>{dash(c.comparison)}</dd>
            <dt>Blog topics seen</dt><dd>{dash(c.blogs)}</dd>
            <dt>Observed Google page-1 positions</dt><dd>{c.serp}</dd>
            <dt>Services without a dedicated page</dt><dd>{dash(c.not_found)}</dd>
          </dl>
        )}
      </div>

      <div className={s.card}>
        <h2 className={s.h2}>Commercial keywords with no matching OneFulfillCenter page</h2>
        <SimpleTable cols={[["keyword", "Keyword", s.kw], ["volume", "Searches / mo"], ["bid_range", "Bid range"], ["competition", "Ads competition"], ["intent", "Intent"], ["score", "Score"], ["page", "Proposed page"]]} rows={data.kwgap.slice(0, 80)} keyField="keyword" />
      </div>

      <div className={s.card}>
        <h2 className={s.h2}>Who is on Google page 1 (checked keywords)</h2>
        <p className={s.muted}>Observed positions on Google US, 27 Nov 2026. A dash means not in the observed top results.</p>
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead><tr><th>Keyword</th><th>Searches / mo</th>{GAP_SITES.map(([k, l]) => <th key={k}>{l}</th>)}<th>Ranked #1</th></tr></thead>
            <tbody>
              {data.gap.map((g) => (
                <tr key={g.keyword}><td className={s.kw}>{g.keyword}</td><td>{g.volume}</td>{GAP_SITES.map(([k]) => { const mm = String(g[k]).match(/^#\d+/); return <td key={k}>{mm ? <Pill text={mm[0]} cls={s.yes} /> : "—"}</td>; })}<td>{g.top1}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Google results ---------------- */

function SerpTab({ data }: { data: SeoBundle }) {
  const kws = useMemo(() => [...new Set(data.serp.map((r) => r.keyword))], [data]);
  const [k, setK] = useState(kws[0] || "");
  const rows = data.serp.filter((r) => r.keyword === k);
  const first = rows[0];
  const paa = first?.paa ? first.paa.split(";").map((x) => x.trim()).filter(Boolean) : [];
  return (
    <section className={s.section}>
      <div className={s.card}>
        <h2 className={s.h2}>Live Google results (US)</h2>
        <p className={s.muted}>Captured from Google.com on 27 Nov 2026 with personalization off. A snapshot: results move.</p>
        <div className={s.controls}><Select id="serp-kw" label="Keyword" value={k} onChange={setK} options={kws} /></div>
        {first?.rewards && <p><b>What Google rewards here:</b> {first.rewards}</p>}
        <div className={s.grid2}>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead><tr><th className={s.num}>#</th><th>Domain</th><th>Result (path shortened)</th><th>Page type</th></tr></thead>
              <tbody>{rows.map((r) => <tr key={r.position}><td className={s.num}>{r.position}</td><td className={s.kw}>{r.domain}</td><td className={s.wrapCell}>{r.url}</td><td>{r.page_type}</td></tr>)}</tbody>
            </table>
          </div>
          <div className={s.card}>
            <h3 className={s.h3}>{paa.length ? "People also ask" : "No “People also ask” questions captured"}</h3>
            {!!paa.length && <ul className={s.list}>{paa.map((x) => <li key={x}>{x}</li>)}</ul>}
            <p className={s.muted}>Use these as FAQ questions on the matching page.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Site audit ---------------- */

function SiteTab({ data }: { data: SeoBundle }) {
  const [flag, setFlag] = useState("");
  const rows = data.site.filter((r) => !flag || r.flag === flag);
  return (
    <section className={s.section}>
      <div className={s.card}>
        <h2 className={s.h2}>Website SEO inventory</h2>
        <div className={s.controls}>
          <label className={s.label} htmlFor="site-flag">Show
            <select id="site-flag" className={s.select} value={flag} onChange={(e) => setFlag(e.target.value)}><option value="">All URLs</option><option value="Issue">Only URLs with an issue</option></select>
          </label>
        </div>
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead><tr><th>Path</th><th>Type</th><th>HTTP</th><th>Status</th><th>Title (live)</th><th>H1 (live)</th><th className={s.num}>Words</th><th>Issue / note</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.url}><td className={s.kw}>{r.path}</td><td>{r.type}</td><td>{r.status}</td><td><Pill text={r.flag} cls={r.flag === "Issue" ? s.warn : s.yes} /></td>
                  <td className={s.wrapCell}>{dash(r.title).replace(/&amp;/g, "&")}</td><td className={s.wrapCell}>{dash(r.h1).replace(/&amp;/g, "&")}</td><td className={s.num}>{dash(r.words)}</td><td className={s.wrapCell}>{dash(r.issue)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className={s.note}>The homepage claims &ldquo;1–2 day ground delivery to 99% of US customers&rdquo; and shows 66 map locations, including 5 &ldquo;Primary Superhubs&rdquo;. The only address in the site&rsquo;s schema is Kissimmee, FL. Confirm which facilities you operate before building location pages or repeating these claims.</p>
    </section>
  );
}

/* ---------------- Action plan ---------------- */

function PlanTab({ data }: { data: SeoBundle }) {
  const [stage, setStage] = useState("");
  const stages = useMemo(() => [...new Set(data.roadmap.map((r) => r.stage))], [data]);
  const [geoFilter, setGeoFilter] = useState("");
  const geoStatuses = useMemo(() => [...new Set(data.geo.map((g) => g.status))], [data]);
  return (
    <section className={s.section}>
      <div className={s.card}>
        <h2 className={s.h2}>90-day SEO roadmap</h2>
        <div className={s.controls}><Select id="rm-stage" label="Stage" value={stage} onChange={setStage} options={stages} all="All stages" /></div>
        <SimpleTable cols={[["stage", "Stage", s.kw], ["workstream", "Workstream"], ["action", "Action", s.wrapCell], ["owner", "Owner"], ["kpi", "How to measure it", s.wrapCell]]} rows={data.roadmap.filter((r) => !stage || r.stage === stage)} keyField="step" />
        <p className={s.muted}>No first-page or #1 ranking is promised within 90 days.</p>
      </div>
      <div className={s.card}>
        <h2 className={s.h2}>New landing page opportunities</h2>
        <SimpleTable cols={[["name", "Page", s.kw], ["url", "Proposed URL"], ["primary", "Primary keyword"], ["volume", "Searches / mo"], ["bid_range", "Bid range"], ["competition", "Ads competition"], ["intent", "Intent"], ["priority", "Priority"], ["kw_count", "Commercial keywords mapped"], ["competitors", "Competitor examples", s.wrapCell], ["content", "Content recommendations", s.wrapCell]]} rows={data.newpages} keyField="url" pill="priority" />
      </div>
      <div className={s.card}>
        <h2 className={s.h2}>Blog content priorities</h2>
        <SimpleTable cols={[["title", "Blog title", s.wrapCell], ["keyword", "Target keyword"], ["volume", "Searches / mo"], ["related", "Related keywords", s.wrapCell], ["problem", "Customer problem"], ["page", "Service page"], ["cta", "Suggested CTA"], ["priority", "Priority"]]} rows={data.blog} keyField="keyword" pill="priority" />
      </div>
      <div className={s.grid2}>
        <div className={s.card}>
          <h2 className={s.h2}>Strong bids + commercial intent</h2>
          <p className={s.muted}>Relevant commercial keywords with a high bid of $40 or more.</p>
          <SimpleTable cols={[["k", "Keyword", s.kw], ["v", "Searches / mo"], ["bh", "Bid high"], ["c", "Competition"], ["p", "Page"]]} rows={data.bids.map((b) => ({ ...b, bh: money(b.bh) }))} keyField="k" />
        </div>
        <div className={s.card}>
          <h2 className={s.h2}>Highest-value long-tail keywords</h2>
          <SimpleTable cols={[["k", "Keyword", s.kw], ["v", "Searches / mo"], ["bh", "Bid high"], ["s", "Score"], ["p", "Page"]]} rows={data.longtail.map((b) => ({ ...b, bh: money(b.bh) }))} keyField="k" />
        </div>
      </div>
      <div className={s.card}>
        <h2 className={s.h2}>Geographic keyword opportunities</h2>
        <p className={s.muted}>Build location pages only for facilities OneFulfillCenter operates. Kissimmee, FL is the only verified address.</p>
        <div className={s.controls}><Select id="geo-st" label="Facility status" value={geoFilter} onChange={setGeoFilter} options={geoStatuses} all="All" /></div>
        <SimpleTable cols={[["k", "Keyword", s.kw], ["v", "Searches / mo"], ["bh", "Bid high"], ["loc", "Location"], ["status", "Facility status", s.wrapCell], ["s", "Score"]]} rows={data.geo.filter((g) => !geoFilter || g.status === geoFilter).map((g) => ({ ...g, bh: money(g.bh) }))} keyField="k" />
      </div>
      <div className={s.card}>
        <h2 className={s.h2}>Keywords that should not be targeted</h2>
        <p className={s.muted}>High-volume keywords that look related but bring the wrong visitors (100+ searches/mo).</p>
        <SimpleTable cols={[["k", "Keyword", s.kw], ["v", "Searches / mo"], ["cl", "Cluster"], ["x", "Reason", s.wrapCell]]} rows={data.notarget.map((k) => ({ ...k, x: k.x || (k.cl === "Software and technology" ? "Software buyers - different audience" : "Competitor brand (navigational)") }))} keyField="k" />
      </div>
    </section>
  );
}
