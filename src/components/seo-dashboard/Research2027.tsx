"use client";

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import s from "./SeoDashboard.module.css";
import { HBarChart } from "./charts";
import { FIELDS, download, guessMapping, locate, normalize, toCsv, volumeType, type FieldKey, type Parsed, type Validation } from "./kpImport";
import { BLOG_STATUSES, PRIORITIES, SEED_STATUSES, type Blog27, type Kw27, type Research27, type Seed27 } from "./types27";

/* ---------------- data hooks (module-level cache: the files are fetched once per page load) ---------------- */
let researchP: Promise<Research27> | null = null;
let kwP: Promise<Kw27[]> | null = null;
const getJson = <T,>(u: string) => fetch(u, { cache: "no-store" }).then((r) => { if (!r.ok) throw new Error(`${u}: HTTP ${r.status}`); return r.json() as Promise<T>; });
export function useResearch() {
  const [d, setD] = useState<Research27 | null>(null); const [err, setErr] = useState("");
  useEffect(() => { (researchP ||= getJson<Research27>("/seo-dashboard/research-2027.json")).then(setD).catch((e) => { researchP = null; setErr(String(e.message || e)); }); }, []);
  return [d, err] as const;
}
function useKw27() {
  const [d, setD] = useState<Kw27[] | null>(null); const [err, setErr] = useState("");
  useEffect(() => { (kwP ||= getJson<Kw27[]>("/seo-dashboard/keywords-2027.json")).then(setD).catch((e) => { kwP = null; setErr(String(e.message || e)); }); }, []);
  return [d, err] as const;
}
function useWritable() {
  const [w, setW] = useState(false);
  useEffect(() => { fetch("/api/seo-dashboard/status/").then((r) => (r.ok ? r.json() : { writable: false })).then((j) => setW(!!j.writable)).catch(() => setW(false)); }, []);
  return w;
}
async function api<T = Record<string, unknown>>(action: string, body: unknown): Promise<T> {
  const r = await fetch(`/api/seo-dashboard/${action}/`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j as { error?: string }).error || `HTTP ${r.status}`);
  return j as T;
}

/* ---------------- shared bits ---------------- */
const fmt = (n: number | null | undefined) => (n == null ? "—" : n.toLocaleString("en-US"));
const money = (v: number | null | undefined) => (v == null ? "—" : `$${v.toFixed(2)}`);
const dash = (v: unknown) => (v === null || v === undefined || v === "" ? "—" : String(v));
const PR_CLS: Record<string, string> = { High: s.t1, "Medium-high": s.t2, Medium: s.t3, Low: s.t4, "Very low": s.t4, "Separate list": s.t4, Excluded: s.ex };
const Pill = ({ text, cls }: { text: string; cls?: string }) => <span className={`${s.pill} ${cls || ""}`}>{text || "—"}</span>;
function Loading({ err, what }: { err: string; what: string }) { return err ? <p className={s.note}>Could not load {what}: {err}</p> : <p className={s.muted}>Loading {what}…</p>; }
function ReadOnlyNote({ writable }: { writable: boolean }) {
  return writable ? <p className={s.muted}><span className={`${s.pill} ${s.yes}`}>Editing on</span> Changes are saved to <code>seo-research/db</code> in this repository (local development).</p>
    : <p className={s.muted}><span className={`${s.pill} ${s.t4}`}>Read-only</span> Editing works when the site runs locally (<code>npm run dev</code>); the deployed page cannot write files.</p>;
}
function Kpi({ label, value, note }: { label: string; value: string; note?: string }) {
  return <div className={s.card}><span className={s.muted}>{label}</span><span className={s.kpiValue}>{value}</span>{note && <span className={s.muted}>{note}</span>}</div>;
}
function Pager({ page, pages, set }: { page: number; pages: number; set: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <div className={s.controls} aria-label="Pagination">
      <button className={s.btn} disabled={page <= 0} onClick={() => set(0)}>First</button>
      <button className={s.btn} disabled={page <= 0} onClick={() => set(page - 1)}>Previous</button>
      <span className={s.muted}>Page {page + 1} of {pages}</span>
      <button className={s.btn} disabled={page >= pages - 1} onClick={() => set(page + 1)}>Next</button>
      <button className={s.btn} disabled={page >= pages - 1} onClick={() => set(pages - 1)}>Last</button>
    </div>
  );
}
function Sel({ id, label, value, set, options, all }: { id: string; label: string; value: string; set: (v: string) => void; options: readonly string[]; all?: string }) {
  return (
    <label className={s.label} htmlFor={id}>{label}
      <select id={id} className={s.select} value={value} onChange={(e) => set(e.target.value)}>
        {all !== undefined && <option value="">{all}</option>}
        {options.map((o) => <option key={o} value={o}>{o || "(computed)"}</option>)}
      </select>
    </label>
  );
}
function Spark({ values }: { values: (number | null)[] }) {
  const v = values.map((x) => x ?? 0); const max = Math.max(1, ...v);
  const pts = v.map((x, i) => `${(i / Math.max(1, v.length - 1)) * 120},${36 - (x / max) * 32}`).join(" ");
  return <svg viewBox="0 0 120 40" width="120" height="40" role="img" aria-label="Monthly searches, last 12 months"><polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth="2" /></svg>;
}

/* =====================================================================================================
   Module A - 2027 overview strip (rendered at the top of the existing Overview tab)
===================================================================================================== */
export function Summary27() {
  const [d, err] = useResearch();
  if (!d) return <div className={s.card}><Loading err={err} what="2027 research summary" /></div>;
  const st = d.stats;
  return (
    <div className={s.card}>
      <h2 className={s.h2}>2027 keyword research</h2>
      <p className={s.muted}>All research runs combined (latest run {st.last_update}; data built {st.built}). Keyword Planner is the volume source; scores are provisional because organic keyword difficulty is not connected.</p>
      <div className={s.kpis}>
        <Kpi label="Discovered keywords" value={fmt(st.discovered)} note={`${fmt(st.rounded)} with exact monthly averages`} />
        <Kpi label="Validated keywords" value={fmt(st.validated)} note={`${fmt(st.excluded)} excluded with a reason`} />
        <Kpi label="Long-tail keywords" value={fmt(st.longtail)} note="3+ words, ≤1,000 searches/mo" />
        <Kpi label="High-priority opportunities" value={fmt(st.high)} note={`+ ${fmt(st.medium_high)} medium-high`} />
        <Kpi label="Keyword gaps" value={fmt(st.gaps)} note={`${st.missing} missing-keyword rows from the page-1 snapshot`} />
        <Kpi label="Mapped to existing URLs" value={fmt(st.mapped)} note={`${st.pages_to_optimize} pages need optimization`} />
        <Kpi label="Blog opportunities" value={fmt(st.blog)} note={`${st.blog_new} new · ${st.blog - st.blog_new} updates`} />
        <Kpi label="Topic clusters" value={fmt(st.clusters)} note={`Seeds: ${st.seeds_2027_with_data} of ${st.seeds_2027} brief seeds with data`} />
      </div>
    </div>
  );
}

/* =====================================================================================================
   Module B - Seed keyword management
===================================================================================================== */
export function SeedsTab() {
  const [d, err] = useResearch();
  const writable = useWritable();
  const [seeds, setSeeds] = useState<Seed27[] | null>(null);
  const [q, setQ] = useState(""); const [cat, setCat] = useState(""); const [st, setSt] = useState("");
  const [edit, setEdit] = useState<string | null>(null); const [draft, setDraft] = useState<Partial<Seed27>>({});
  const [add, setAdd] = useState({ keyword: "", category: "" }); const [msg, setMsg] = useState("");
  useEffect(() => { if (d && !seeds) setSeeds(d.seeds); }, [d, seeds]);
  if (!d || !seeds) return <section className={s.section}><div className={s.card}><Loading err={err} what="seeds" /></div></section>;
  const computed = (x: Seed27) => x.status || x.computed_status || (x.metrics ? "Researched" : "Not yet researched");
  const merge = (fresh: Seed27[]) => setSeeds(fresh.map((f) => ({ ...(seeds.find((o) => o.id === f.id) || { metrics: null, ideas: 0, computed_status: "Not yet researched (rebuild to fetch status)" }), ...f })));
  const run = async (body: unknown, done: string) => {
    try { const j = await api<{ seeds: Seed27[]; added?: number; duplicates?: number }>("seeds", body); merge(j.seeds); setMsg(done + (j.added !== undefined ? ` (${j.added} added, ${j.duplicates} duplicates skipped)` : "")); }
    catch (e) { setMsg(`Not saved: ${(e as Error).message}`); }
  };
  const cats = d.categories.concat(["Unassigned"]);
  const statuses = Array.from(new Set(seeds.map(computed))).sort();
  const rows = seeds.filter((x) => (!q || x.keyword.includes(q.toLowerCase())) && (!cat || x.category === cat) && (!st || computed(x) === st));
  const onCsv = async (f: File) => {
    const text = await f.text();
    const lines = text.split(/\r?\n/).map((l) => l.split(",").map((c) => c.replace(/^"|"$/g, "").trim())).filter((l) => l[0]);
    const hasHead = /keyword/i.test(lines[0]?.[0] || "");
    const list = (hasHead ? lines.slice(1) : lines).map((l) => ({ keyword: l[0], category: l[1] || "Unassigned", notes: l[2] || "" }));
    await run({ op: "import", seeds: list }, `Imported ${f.name}`);
  };
  const exportCsv = () => download("seed-keywords.csv", toCsv(["Keyword", "Category", "Status", "Searches/mo", "Competition", "Ideas found", "Sources", "Notes", "Updated"],
    rows.map((x) => [x.keyword, x.category, computed(x), x.metrics?.v ?? "", x.metrics?.c ?? "", x.ideas, x.sources.join("; "), x.notes, x.updated])));
  const byCat = d.categories.map((c) => ({ label: c, value: seeds.filter((x) => x.category === c).length }));
  return (
    <section className={s.section}>
      <div className={s.card}>
        <h2 className={s.h2}>Seed keyword management</h2>
        <p className={s.muted}>{fmt(seeds.length)} seeds: the 2027 brief's 10 categories, the round-1 idea searches and the round-3 seed database. Status is computed from the research runs unless you set it. “Queued for expansion” marks a seed for the next Keyword Planner run (Keyword Planner API is not connected, so expansion is run through the Keyword Planner interface and imported in the Import tab).</p>
        <ReadOnlyNote writable={writable} />
        {writable && (
          <form className={s.controls} onSubmit={(e) => { e.preventDefault(); if (add.keyword.trim()) run({ op: "create", seed: { ...add, category: add.category || "Unassigned", status: "Queued for expansion" } }, `Added “${add.keyword}”`).then(() => setAdd({ keyword: "", category: add.category })); }}>
            <label className={s.label} htmlFor="sd-new">New seed<input id="sd-new" className={s.input} value={add.keyword} maxLength={80} onChange={(e) => setAdd({ ...add, keyword: e.target.value })} placeholder="e.g. 3pl for cosmetics" /></label>
            <Sel id="sd-newcat" label="Category" value={add.category} set={(v) => setAdd({ ...add, category: v })} options={cats} all="Choose…" />
            <button className={`${s.btn} ${s.btnPrimary}`} type="submit">Add seed</button>
            <label className={s.btn}>Import CSV<input type="file" accept=".csv,text/csv" hidden onChange={(e) => e.target.files?.[0] && onCsv(e.target.files[0])} /></label>
            <span className={s.muted}>CSV columns: keyword, category, notes</span>
          </form>
        )}
        {msg && <p className={s.muted} role="status">{msg}</p>}
        <div className={s.controls}>
          <label className={s.label} htmlFor="sd-q">Search<input id="sd-q" type="search" className={s.input} value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <Sel id="sd-cat" label="Category" value={cat} set={setCat} options={cats} all="All categories" />
          <Sel id="sd-st" label="Research status" value={st} set={setSt} options={statuses} all="All statuses" />
          <button className={s.btn} onClick={exportCsv}>Export CSV ({fmt(rows.length)})</button>
        </div>
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead><tr><th>Seed keyword</th><th>Category</th><th>Research status</th><th className={s.num}>Searches / mo</th><th>Ads competition</th><th className={s.num}>Ideas found</th><th>Source</th><th>Notes</th>{writable && <th>Actions</th>}</tr></thead>
            <tbody>
              {rows.slice(0, 500).map((x) => edit === x.id ? (
                <tr key={x.id}>
                  <td><input aria-label="Seed keyword" className={s.input} value={draft.keyword ?? x.keyword} onChange={(e) => setDraft({ ...draft, keyword: e.target.value })} /></td>
                  <td><select aria-label="Category" className={s.select} value={draft.category ?? x.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>{cats.map((c) => <option key={c}>{c}</option>)}</select></td>
                  <td><select aria-label="Status" className={s.select} value={draft.status ?? x.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>{SEED_STATUSES.map((c) => <option key={c} value={c}>{c || "(computed)"}</option>)}</select></td>
                  <td className={s.num}>{x.metrics?.v ?? "—"}</td><td>{dash(x.metrics?.c)}</td><td className={s.num}>{x.ideas}</td><td>{x.sources.join(", ")}</td>
                  <td><input aria-label="Notes" className={s.input} value={draft.notes ?? x.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} /></td>
                  <td className={s.nowrap}><button className={`${s.btn} ${s.btnPrimary}`} onClick={() => run({ op: "update", id: x.id, seed: draft }, "Saved").then(() => { setEdit(null); setDraft({}); })}>Save</button> <button className={s.btn} onClick={() => { setEdit(null); setDraft({}); }}>Cancel</button></td>
                </tr>
              ) : (
                <tr key={x.id}>
                  <td className={s.kw}>{x.keyword}</td><td>{x.category}</td><td><Pill text={computed(x)} cls={computed(x) === "Researched" ? s.yes : computed(x).startsWith("No data") ? s.part : computed(x).startsWith("Queued") ? s.t2 : s.t4} /></td>
                  <td className={s.num}>{x.metrics?.v ?? "—"}</td><td>{dash(x.metrics?.c)}</td><td className={s.num}>{x.ideas}</td><td>{x.sources.join(", ")}</td><td className={s.wrapCell}>{dash(x.notes)}</td>
                  {writable && <td className={s.nowrap}><button className={s.btn} onClick={() => { setEdit(x.id); setDraft({}); }}>Edit</button> <button className={s.btn} onClick={() => run({ op: "update", id: x.id, seed: { status: "Queued for expansion" } }, `Queued “${x.keyword}” for expansion`)}>Expand</button> <button className={s.btn} onClick={() => { if (confirm(`Delete seed “${x.keyword}”? Research runs are not affected.`)) run({ op: "delete", id: x.id }, "Deleted"); }}>Delete</button></td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length > 500 && <p className={s.muted}>Showing the first 500 of {fmt(rows.length)}; narrow the filters to see the rest.</p>}
      </div>
      <div className={s.card}><h2 className={s.h2}>Seeds by category</h2><HBarChart bars={byCat} label="Seed keywords per category" /></div>
    </section>
  );
}

/* =====================================================================================================
   Module C - Keyword research table (+ details drawer, bulk categorisation, export)
===================================================================================================== */
const COLS: { key: keyof Kw27 | "score"; label: string; num?: boolean }[] = [
  { key: "k", label: "Keyword" }, { key: "sd", label: "Seed keyword" }, { key: "cat", label: "Category" }, { key: "n", label: "Searches / mo", num: true },
  { key: "c", label: "Competition" }, { key: "ci", label: "Comp. index", num: true }, { key: "bl", label: "Low CPC", num: true }, { key: "bh", label: "High CPC", num: true },
  { key: "score", label: "Keyword difficulty" }, { key: "i", label: "Search intent" }, { key: "fs", label: "Funnel" }, { key: "kt", label: "Keyword type" },
  { key: "sp", label: "Priority score", num: true }, { key: "u", label: "Ranking URL" }, { key: "ru", label: "Data source" }, { key: "pr", label: "Last updated" },
];
const PAGE = 100;
export function Keywords27Tab() {
  const [d] = useResearch(); const [rows, err] = useKw27(); const writable = useWritable();
  const [q, setQ] = useState(""); const [cat, setCat] = useState(""); const [pr, setPr] = useState("validated"); const [intent, setIntent] = useState("");
  const [fs, setFs] = useState(""); const [kt, setKt] = useState(""); const [min, setMin] = useState(""); const [lt, setLt] = useState(false);
  const [sort, setSort] = useState<{ k: string; dir: 1 | -1 }>({ k: "sp", dir: -1 }); const [page, setPage] = useState(0);
  const [sel, setSel] = useState<Set<string>>(new Set()); const [bulk, setBulk] = useState(""); const [msg, setMsg] = useState("");
  const [open, setOpen] = useState<Kw27 | null>(null);
  const filtered = useMemo(() => {
    if (!rows) return [];
    const ql = q.trim().toLowerCase(); const mn = Number(min) || 0;
    const r = rows.filter((o) => (!ql || o.k.includes(ql)) && (!cat || o.cat === cat) && (pr === "all" || (pr === "validated" ? o.val : o.pr === pr))
      && (!intent || o.i === intent) && (!fs || o.fs === fs) && (!kt || o.kt === kt) && (!mn || (o.n ?? -1) >= mn) && (!lt || o.lt));
    const key = sort.k as keyof Kw27;
    return r.sort((a, b) => { const x = a[key] ?? -Infinity, y = b[key] ?? -Infinity; return (x < y ? -1 : x > y ? 1 : (b.n ?? 0) - (a.n ?? 0)) * sort.dir; });
  }, [rows, q, cat, pr, intent, fs, kt, min, lt, sort]);
  useEffect(() => setPage(0), [q, cat, pr, intent, fs, kt, min, lt, sort]);
  if (!rows || !d) return <section className={s.section}><div className={s.card}><Loading err={err} what="17,000+ keywords" /></div></section>;
  const pages = Math.ceil(filtered.length / PAGE); const view = filtered.slice(page * PAGE, page * PAGE + PAGE);
  const cats = d.categories; const kts = Array.from(new Set(rows.map((o) => o.kt))).sort();
  const runName = (i: number) => d.run_names[i] ?? "";
  const runDate = (i: number) => d.runs[i]?.collected ?? "";
  const toggle = (k: string) => setSel((p) => { const n = new Set(p); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const allOn = view.length > 0 && view.every((o) => sel.has(o.k));
  const exportRows = (list: Kw27[], name: string) => download(name, toCsv(
    ["Keyword", "Seed keyword", "Category", "Avg monthly searches", "Volume type", "3-month change", "YoY change", "Competition (Google Ads)", "Competition index", "Top of page bid low (USD)", "Top of page bid high (USD)", "Keyword difficulty", "Search intent", "Funnel stage", "Keyword type", "Priority score (raw /100, KD unscored)", "Provisional score", "Priority", "Recommended page", "Mapped OFC URL", "Data source run", "Collected", "Exclusion reason"],
    list.map((o) => [o.k, o.sd, o.cat, o.n, o.vt === "r" ? "Rounded average" : "Bucketed range", o.m3, o.yoy, o.c, o.ci, o.bl, o.bh, "Not available", o.i, o.fs, o.kt, o.s, o.sp, o.pr, o.pn ?? o.p, o.u, runName(o.ru), runDate(o.ru), o.x])));
  const doBulk = async () => {
    if (!bulk || !sel.size) return;
    try { await api("keywords", { keywords: Array.from(sel), category: bulk }); setMsg(`${sel.size} keywords set to “${bulk}”. Applied to scores and pillars on the next rebuild (History tab).`); setSel(new Set()); }
    catch (e) { setMsg(`Not saved: ${(e as Error).message}`); }
  };
  const hdr = (c: (typeof COLS)[number]) => c.key === "score" || c.key === "u" || c.key === "ru" || c.key === "pr" ? <th key={c.label}>{c.label}</th>
    : <th key={c.label} className={c.num ? s.num : ""} aria-sort={sort.k === c.key ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
        <button className={s.sortBtn} onClick={() => setSort({ k: c.key, dir: sort.k === c.key ? (sort.dir === 1 ? -1 : 1) : c.num ? -1 : 1 })}>{c.label}{sort.k === c.key ? (sort.dir === 1 ? " ▲" : " ▼") : ""}</button>
      </th>;
  return (
    <section className={s.section}>
      <div className={s.card}>
        <h2 className={s.h2}>Keyword research table</h2>
        <p className={s.muted}>{fmt(rows.length)} keywords from {d.runs.length} research runs, each with the metrics of its newest English run. Keyword difficulty and ranking URLs are not available (no organic SEO data source or Search Console); the column shows the mapped OneFulfillCenter page instead. Click a keyword for details.</p>
        <div className={s.controls}>
          <label className={s.label} htmlFor="k27-q">Search<input id="k27-q" type="search" className={s.input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. prep center pricing" /></label>
          <Sel id="k27-pr" label="Priority" value={pr} set={setPr} options={["validated", "all", ...PRIORITIES]} />
          <Sel id="k27-cat" label="Category" value={cat} set={setCat} options={cats} all="All categories" />
          <Sel id="k27-i" label="Intent" value={intent} set={setIntent} options={["Transactional", "Commercial investigation", "Informational", "Navigational"]} all="All intents" />
          <Sel id="k27-fs" label="Funnel" value={fs} set={setFs} options={["TOFU", "MOFU", "BOFU"]} all="All stages" />
          <Sel id="k27-kt" label="Keyword type" value={kt} set={setKt} options={kts} all="All types" />
          <Sel id="k27-min" label="Min searches" value={min} set={setMin} options={["10", "50", "100", "500", "1000", "5000"]} all="Any" />
          <label className={`${s.label} ${s.check}`}><input type="checkbox" checked={lt} onChange={(e) => setLt(e.target.checked)} /> Long-tail only</label>
        </div>
        <div className={s.controls}>
          <span className={s.muted}>{fmt(filtered.length)} match · {sel.size} selected</span>
          <button className={s.btn} onClick={() => exportRows(filtered, "keywords-filtered.csv")}>Export CSV (filtered)</button>
          {sel.size > 0 && <button className={s.btn} onClick={() => exportRows(rows.filter((o) => sel.has(o.k)), "keywords-selected.csv")}>Export CSV (selected)</button>}
          <a className={s.btn} href="/seo-dashboard/OneFulfillCenter-2027-Keyword-Research.xlsx" download>Download XLSX (full workbook)</a>
          {writable && sel.size > 0 && <>
            <Sel id="k27-bulk" label="Bulk set category" value={bulk} set={setBulk} options={cats} all="Choose…" />
            <button className={`${s.btn} ${s.btnPrimary}`} onClick={doBulk} disabled={!bulk}>Apply to {sel.size}</button>
          </>}
          {sel.size > 0 && <button className={s.btn} onClick={() => setSel(new Set())}>Clear selection</button>}
        </div>
        {msg && <p className={s.muted} role="status">{msg}</p>}
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead><tr><th><input type="checkbox" aria-label="Select all on this page" checked={allOn} onChange={() => setSel((p) => { const n = new Set(p); view.forEach((o) => (allOn ? n.delete(o.k) : n.add(o.k))); return n; })} /></th>{COLS.map(hdr)}</tr></thead>
            <tbody>
              {view.map((o) => (
                <tr key={o.k}>
                  <td><input type="checkbox" aria-label={`Select ${o.k}`} checked={sel.has(o.k)} onChange={() => toggle(o.k)} /></td>
                  <td className={s.kw}><button className={s.linkBtn} onClick={() => setOpen(o)}>{o.k}</button></td>
                  <td>{dash(o.sd)}</td><td>{o.cat}</td><td className={s.num}>{o.v}</td><td>{dash(o.c)}</td><td className={s.num}>{dash(o.ci)}</td>
                  <td className={s.num}>{money(o.bl)}</td><td className={s.num}>{money(o.bh)}</td><td className={s.muted}>Not available</td><td>{o.i}</td><td>{o.fs}</td><td>{o.kt}</td>
                  <td className={s.num}>{o.pr === "Excluded" ? "—" : <><b>{o.sp.toFixed(0)}</b> <span className={s.muted}>({o.s.toFixed(0)} raw)</span></>} <Pill text={o.pr} cls={PR_CLS[o.pr]} /></td>
                  <td>{o.u ? <a href={o.u} target="_blank" rel="noreferrer">{o.u.replace("https://onefulfillcenter.com", "") || "/"}</a> : <span className={s.muted}>{o.pn || "—"}</span>}</td>
                  <td>Keyword Planner{o.vt === "b" ? " (range)" : ""}</td><td className={s.nowrap}>{runDate(o.ru)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pager page={page} pages={pages} set={setPage} />
      </div>
      {open && <Drawer o={open} d={d} close={() => setOpen(null)} />}
    </section>
  );
}
function Drawer({ o, d, close }: { o: Kw27; d: Research27; close: () => void }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && close(); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [close]);
  const run = d.runs[o.ru];
  const why = o.sc ? [`Intent & commercial relevance: ${o.sc[0]}/30 (${o.ir ?? o.i})`, "Keyword difficulty: 0/25 — not available, not awarded", `Search volume: ${o.sc[2]}/20 (${o.v}${o.vt === "b" ? ", bucketed range" : ""})`, `Business relevance: ${o.sc[3]}/15 (${o.cl})`, `Conversion potential: ${o.sc[4]}/10 (${o.fs})`] : [];
  return (
    <div className={s.drawerBack} onClick={close} role="presentation">
      <aside className={s.drawer} role="dialog" aria-modal="true" aria-label={`Details for ${o.k}`} onClick={(e) => e.stopPropagation()}>
        <div className={s.drawerHead}><h2 className={s.h2}>{o.k}</h2><button className={s.btn} onClick={close} autoFocus>Close</button></div>
        <div className={s.controls}><Pill text={o.pr} cls={PR_CLS[o.pr]} /><Pill text={o.i} /><Pill text={o.fs} /><Pill text={o.kt} /></div>
        {o.x && <p className={s.note}>Excluded: {o.x}</p>}
        {o.note && <p className={s.note}>{o.note}</p>}
        <h3 className={s.h3}>Keyword Planner (measured)</h3>
        <dl className={s.dl}>
          <dt>Avg. monthly searches</dt><dd>{o.v} {o.vt === "b" && <span className={s.muted}>(bucketed range from an account without ad spend)</span>}</dd>
          <dt>Trend</dt><dd>{o.mo?.length ? <Spark values={o.mo} /> : <span className={s.muted}>No monthly values in this run</span>} <span className={s.muted}>3-mo {dash(o.m3)} · YoY {dash(o.yoy)}</span></dd>
          <dt>Google Ads competition</dt><dd>{dash(o.c)} {o.ci != null && `(index ${o.ci})`} <span className={s.muted}>— paid competition, not organic difficulty</span></dd>
          <dt>Top-of-page bid</dt><dd>{money(o.bl)} – {money(o.bh)} {o.cur || "USD"}</dd>
          <dt>Source</dt><dd>{run ? `${run.name} · ${run.collected} · ${run.location}, ${run.language}, ${run.network}` : "—"}</dd>
          {!!o.h?.length && <><dt>History</dt><dd>{o.h.map(([ri, n]) => `${d.runs[ri]?.collected} (${d.runs[ri]?.volume_type}): ${n ?? "no data"}`).join(" · ")}</dd></>}
          <dt>Exports</dt><dd>{o.src?.join(", ") || "—"}</dd>
        </dl>
        <h3 className={s.h3}>Analyst classification</h3>
        <dl className={s.dl}>
          <dt>Category / cluster</dt><dd>{o.cat} · {o.cl}</dd><dt>Seed</dt><dd>{dash(o.sd)} <span className={s.muted}>(closest seed in the export that found it)</span></dd>
          <dt>Recommended page</dt><dd>{o.pn || o.p} {o.u && <a href={o.u} target="_blank" rel="noreferrer">{o.u}</a>}</dd>
          <dt>Ranking URL</dt><dd className={s.muted}>Not available — needs Search Console or a rank tracker</dd>
          {o.geo_status && <><dt>Location check</dt><dd>{o.geo_status}</dd></>}
          <dt>Long-tail</dt><dd>{o.lt ? "Yes" : "No"}</dd>
        </dl>
        {o.pr !== "Excluded" && <>
          <h3 className={s.h3}>Why this score ({o.s.toFixed(0)}/100 raw · {o.sp.toFixed(0)} provisional)</h3>
          <ul className={s.list}>{why.map((w) => <li key={w}>{w}</li>)}</ul>
          <p className={s.muted}>{d.score_model.note}</p>
        </>}
      </aside>
    </div>
  );
}

/* =====================================================================================================
   Module D - Long-tail explorer
===================================================================================================== */
const LT_TYPES = ["Question", "Commercial", "Comparison", "Business size", "Industry", "Operational", "Geographic", "Other long-tail", "Head term"];
export function LongtailTab() {
  const [d, err] = useResearch(); const [rows] = useKw27();
  const [q, setQ] = useState(""); const [open, setOpen] = useState<Set<string>>(new Set()); const [type, setType] = useState("");
  const by = useMemo(() => new Map((rows || []).map((o) => [o.k, o])), [rows]);
  if (!d) return <section className={s.section}><div className={s.card}><Loading err={err} what="long-tail groups" /></div></section>;
  const groups = d.longtail.filter((g) => (!q || g.seed.includes(q.toLowerCase()) || Object.values(g.groups).some((l) => l.some((k) => k.includes(q.toLowerCase())))) && (!type || g.groups[type]?.length));
  const tg = (k: string) => setOpen((p) => { const n = new Set(p); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const typeTotals = LT_TYPES.map((t) => ({ label: t, value: d.longtail.reduce((a, g) => a + (g.groups[t]?.length || 0), 0) })).filter((b) => b.value);
  return (
    <section className={s.section}>
      <div className={s.grid2}>
        <div className={s.card}>
          <h2 className={s.h2}>Long-tail keyword explorer</h2>
          <p className={s.muted}>Validated long-tail, question, comparison, business-size, industry and location keywords grouped under the seed that produced them (closest seed in the same Keyword Planner search). Only keywords with real Keyword Planner rows are shown — no generated combinations.</p>
          <div className={s.controls}>
            <label className={s.label} htmlFor="lt-q">Search<input id="lt-q" type="search" className={s.input} value={q} onChange={(e) => setQ(e.target.value)} /></label>
            <Sel id="lt-t" label="Pattern" value={type} set={setType} options={LT_TYPES} all="All patterns" />
            <button className={s.btn} onClick={() => setOpen(new Set(groups.slice(0, 20).map((g) => g.seed)))}>Expand top 20</button>
            <button className={s.btn} onClick={() => setOpen(new Set())}>Collapse all</button>
          </div>
        </div>
        <div className={s.card}><h2 className={s.h2}>Keywords by expansion pattern</h2><HBarChart bars={typeTotals} label="Long-tail keywords by pattern" /></div>
      </div>
      <div className={s.card}>
        <p className={s.muted}>{fmt(groups.length)} seeds</p>
        <div className={s.stack}>
          {groups.slice(0, 150).map((g) => (
            <div key={g.seed} className={s.group}>
              <button className={s.groupHead} aria-expanded={open.has(g.seed)} onClick={() => tg(g.seed)}>
                <span>{open.has(g.seed) ? "▾" : "▸"} <b>{g.seed}</b></span><span className={s.muted}>{g.total} keywords · {Object.keys(g.groups).length} patterns</span>
              </button>
              {open.has(g.seed) && (
                <div className={s.groupBody}>
                  {LT_TYPES.filter((t) => g.groups[t]?.length && (!type || t === type)).map((t) => (
                    <div key={t}>
                      <h3 className={s.h3}>{t} <span className={s.chip}>{g.groups[t].length}</span></h3>
                      <div className={s.tableWrap}>
                        <table className={s.table}><thead><tr><th>Keyword</th><th className={s.num}>Searches / mo</th><th>Intent</th><th>Funnel</th><th>Priority</th></tr></thead>
                          <tbody>{g.groups[t].slice(0, 25).map((k) => { const o = by.get(k); return <tr key={k}><td className={s.kw}>{k}</td><td className={s.num}>{o?.v ?? "—"}</td><td>{o?.i ?? "—"}</td><td>{o?.fs ?? "—"}</td><td>{o ? <Pill text={o.pr} cls={PR_CLS[o.pr]} /> : "—"}</td></tr>; })}</tbody>
                        </table>
                      </div>
                      {g.groups[t].length > 25 && <p className={s.muted}>+ {g.groups[t].length - 25} more in the keyword table (filter by this seed).</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =====================================================================================================
   Module E - Competitor analysis
===================================================================================================== */
export function Competitors27Tab() {
  const [d, err] = useResearch();
  const [comp, setComp] = useState(""); const [tracked, setTracked] = useState(true); const [prof, setProf] = useState("");
  if (!d) return <section className={s.section}><div className={s.card}><Loading err={err} what="competitor data" /></div></section>;
  const rows = d.comp_rows.filter((r) => (!tracked || r.tracked) && (!comp || r.competitor === comp || r.domain === comp));
  const names = Array.from(new Set(d.comp_rows.filter((r) => r.tracked).map((r) => r.competitor))).sort();
  const appear = names.map((n) => { const rs = d.comp_rows.filter((r) => r.competitor === n); return { label: n, value: rs.length, note: `avg #${(rs.reduce((a, r) => a + r.pos, 0) / rs.length).toFixed(1)}` }; }).sort((a, b) => b.value - a.value);
  const doms = Object.entries(d.comp_rows.reduce<Record<string, number>>((a, r) => { a[r.domain] = (a[r.domain] || 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([label, value]) => ({ label, value }));
  const domainKey = (x: string) => x.split(" ")[0].replace(/^www\./, "");
  const profDomains = Array.from(new Set(d.comp_profiles.map((x) => domainKey(x.domain)))).sort();
  const matches = d.comp_profiles.filter((x) => domainKey(x.domain) === prof);
  const p = matches.find((x) => x.has_page) || matches[0];
  const older = matches.filter((x) => x !== p);
  const FLAGS = ["pricing", "integrations", "locations", "industries", "comparison_or_alternatives", "amazon_fba_prep", "b2b_retail_edi", "returns", "kitting", "cross_docking", "subscription_box", "shopify", "cost_calculator"];
  const new8 = d.comp_profiles.filter((x) => x.has_page);
  return (
    <section className={s.section}>
      <div className={s.card}>
        <h2 className={s.h2}>Competitor analysis</h2>
        <p className={s.note}>Competitor ranking keywords, positions, traffic and keyword difficulty need an organic SEO database (Ahrefs is not authorized) — they are not shown and not estimated. What is shown: Google US page-1 positions for {new Set(d.comp_rows.map((r) => r.keyword)).size} keywords (snapshot 27 Nov 2026) and what each competitor's website actually contains (28 Nov 2026).</p>
      </div>
      <div className={s.grid2}>
        <div className={s.card}><h2 className={s.h2}>Tracked competitors on page 1</h2><p className={s.muted}>Appearances across the checked keywords; note shows average position.</p><HBarChart bars={appear} label="Page-1 appearances by competitor" /></div>
        <div className={s.card}><h2 className={s.h2}>Most frequent page-1 domains</h2><p className={s.muted}>Includes directories and publishers, which hold many of these results.</p><HBarChart bars={doms} label="Page-1 appearances by domain" color="var(--s2)" /></div>
      </div>
      <div className={s.card}>
        <h2 className={s.h2}>Competitor keyword positions (page-1 snapshot)</h2>
        <div className={s.controls}>
          <Sel id="c27-c" label="Competitor" value={comp} set={setComp} options={names} all="All" />
          <label className={`${s.label} ${s.check}`}><input type="checkbox" checked={tracked} onChange={(e) => setTracked(e.target.checked)} /> Tracked competitors only</label>
          <button className={s.btn} onClick={() => download("competitor-positions.csv", toCsv(["Keyword", "Competitor", "Domain", "URL", "Position", "Searches/mo", "Keyword difficulty", "Est. traffic", "Intent", "OneFulfillCenter position", "Gap type"], rows.map((r) => [r.keyword, r.competitor, r.domain, r.url, r.pos, r.v, "Not available", "Not available", r.intent, r.ofc_pos ?? "Not in top 10", r.gap])))}>Export CSV</button>
        </div>
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead><tr><th>Competitor</th><th>Competitor URL</th><th>Keyword</th><th className={s.num}>Position</th><th className={s.num}>Searches / mo</th><th>Keyword difficulty</th><th>Est. traffic</th><th>Intent</th><th>OFC position</th><th>Gap type</th></tr></thead>
            <tbody>{rows.map((r, i) => <tr key={i}><td>{r.competitor || r.domain}</td><td className={s.wrapCell}><a href={r.url} target="_blank" rel="noreferrer">{r.url.replace("https://", "")}</a></td><td className={s.kw}>{r.keyword}</td><td className={s.num}>{r.pos}</td><td className={s.num}>{r.v || "—"}</td><td className={s.muted}>Not available</td><td className={s.muted}>Not available</td><td>{dash(r.intent)}</td><td>{r.ofc_pos ?? "Not in top 10"}</td><td>{r.gap ? <Pill text={r.gap} cls={s.part} /> : "—"}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
      {new8.length > 0 && (
        <div className={s.card}>
          <h2 className={s.h2}>What the 2027 competitor set has on their sites</h2>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead><tr><th>Competitor</th>{FLAGS.map((f) => <th key={f}>{f.replace(/_/g, " ")}</th>)}</tr></thead>
              <tbody>
                <tr><td className={s.kw}>OneFulfillCenter</td>{FLAGS.map((f) => { const has = ["amazon_fba_prep", "b2b_retail_edi", "returns", "kitting", "cross_docking", "subscription_box"].includes(f); return <td key={f}><Pill text={has ? "Yes" : "No"} cls={has ? s.yes : s.no} /></td>; })}</tr>
                {new8.map((c) => <tr key={c.domain}><td className={s.kw}>{c.name || c.domain}</td>{FLAGS.map((f) => { const v = c.has_page?.[f]; const has = !!v && v !== "not found" && String(v) !== "false"; return <td key={f}>{has ? <a href={String(v).split(/[ ;]/)[0]} target="_blank" rel="noreferrer"><Pill text="Yes" cls={s.yes} /></a> : <Pill text="No" cls={s.no} />}</td>; })}</tr>)}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <div className={s.card}>
        <h2 className={s.h2}>Competitor profiles</h2>
        <Sel id="c27-p" label="Competitor" value={prof} set={setProf} options={profDomains} all="Choose a competitor…" />
        {p && (
          <dl className={s.dl}>
            <dt>Business model</dt><dd>{dash(p.positioning)}</dd>
            {p.services && <><dt>Main services</dt><dd>{p.services.join(", ")}</dd></>}
            {p.customers && <><dt>Target customers</dt><dd>{p.customers.join(", ")}</dd></>}
            {p.industries && <><dt>Industry focus</dt><dd>{p.industries.join(", ")}</dd></>}
            {p.blog_categories && <><dt>Blog categories</dt><dd>{p.blog_categories.join(", ") || "—"}</dd></>}
            {p.formats && <><dt>Content formats</dt><dd>{p.formats.join(", ")}</dd></>}
            {p.linking && <><dt>Internal linking</dt><dd>{p.linking}</dd></>}
            {p.pages && <><dt>Main landing pages</dt><dd><ul className={s.list}>{p.pages.slice(0, 25).map((x) => <li key={x.url}><a href={x.url} target="_blank" rel="noreferrer">{x.title_or_topic || x.url}</a> <span className={s.muted}>{x.page_type}</span></li>)}</ul></dd></>}
            {p.posts && <><dt>Sample blog posts</dt><dd><ul className={s.list}>{p.posts.slice(0, 15).map((x) => <li key={x.url}><a href={x.url} target="_blank" rel="noreferrer">{x.title}</a></li>)}</ul></dd></>}
            {p.notes && <><dt>Notes</dt><dd>{p.notes}</dd></>}
            <dt>Source</dt><dd>{p.source}{older.map((o) => <span key={o.source}><br />{o.source}: {o.positioning}</span>)}</dd>
          </dl>
        )}
      </div>
    </section>
  );
}

/* =====================================================================================================
   Module F - Keyword gap analysis
===================================================================================================== */
const GAP_TYPES = ["Missing keyword", "Weak ranking", "Content gap", "Commercial gap", "Long-tail gap", "CTR opportunity", "Content update"];
export function GapsTab() {
  const [d, err] = useResearch();
  const [type, setType] = useState(""); const [comp, setComp] = useState(""); const [cat, setCat] = useState(""); const [intent, setIntent] = useState(""); const [pc, setPc] = useState("");
  const [page, setPage] = useState(0);
  const rows = useMemo(() => (d ? d.gaps.filter((g) => (!type || g.type === type) && (!comp || g.competitor === comp) && (!cat || g.cat === cat) && (!intent || g.intent === intent) && (!pc || g.pclass === pc)).sort((a, b) => b.prio - a.prio) : []), [d, type, comp, cat, intent, pc]);
  useEffect(() => setPage(0), [type, comp, cat, intent, pc]);
  if (!d) return <section className={s.section}><div className={s.card}><Loading err={err} what="gap analysis" /></div></section>;
  const counts = GAP_TYPES.map((t) => ({ label: t, value: d.gaps.filter((g) => g.type === t).length, note: d.blocked_gaps[t] ? "blocked" : undefined }));
  const comps = Array.from(new Set(d.gaps.map((g) => g.competitor).filter(Boolean))).sort();
  return (
    <section className={s.section}>
      <div className={s.grid2}>
        <div className={s.card}>
          <h2 className={s.h2}>Keyword gap analysis</h2>
          <p className={s.muted}>Seven gap types. Missing-keyword rows come from the Google page-1 snapshot; commercial gaps pair a buying-intent keyword with a competitor page type OneFulfillCenter lacks; content gaps are topics with no OFC page; long-tail gaps are keywords whose mapped OFC page copy doesn't cover them (checked against the site's own source).</p>
          <ul className={s.list}>{Object.entries(d.blocked_gaps).map(([t, why]) => <li key={t}><Pill text={`${t}: blocked`} cls={s.part} /> {why}</li>)}</ul>
        </div>
        <div className={s.card}><h2 className={s.h2}>Gaps by type</h2><HBarChart bars={counts} label="Keyword gaps by type" /></div>
      </div>
      <div className={s.card}>
        <div className={s.controls}>
          <Sel id="g-t" label="Gap type" value={type} set={setType} options={GAP_TYPES} all="All types" />
          <Sel id="g-c" label="Competitor" value={comp} set={setComp} options={comps} all="All" />
          <Sel id="g-cat" label="Category" value={cat} set={setCat} options={d.categories} all="All categories" />
          <Sel id="g-i" label="Intent" value={intent} set={setIntent} options={["Transactional", "Commercial investigation", "Informational", "Navigational"]} all="All intents" />
          <Sel id="g-p" label="Priority" value={pc} set={setPc} options={["High", "Medium-high", "Medium", "Low", "Very low"]} all="All" />
          <button className={s.btn} onClick={() => download("keyword-gaps.csv", toCsv(["Gap type", "Keyword", "Competitor", "Competitor URL", "OFC URL", "Search volume", "Keyword difficulty", "Intent", "Funnel", "Category", "Business relevance %", "Recommended action", "Priority score", "Priority", "Evidence"], rows.map((g) => [g.type, g.keyword, g.competitor, g.competitor_url, g.ofc_url, g.v, "Not available", g.intent, g.fs, g.cat, g.rel, g.action, g.prio, g.pclass, g.why])))}>Export CSV ({fmt(rows.length)})</button>
        </div>
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead><tr><th>Gap type</th><th>Keyword</th><th>Competitor</th><th>Competitor URL</th><th>OFC URL</th><th className={s.num}>Searches / mo</th><th>KD</th><th>Intent</th><th className={s.num}>Relevance</th><th>Recommended action</th><th className={s.num}>Priority</th></tr></thead>
            <tbody>{rows.slice(page * PAGE, page * PAGE + PAGE).map((g, i) => <tr key={i}><td><Pill text={g.type} /></td><td className={s.kw}>{g.keyword}</td><td>{dash(g.competitor)}</td><td className={s.wrapCell}>{g.competitor_url ? <a href={g.competitor_url} target="_blank" rel="noreferrer">{g.competitor_url.replace(/^https?:\/\//, "")}</a> : <span className={s.muted}>Not available</span>}</td><td>{g.ofc_url ? <a href={g.ofc_url} target="_blank" rel="noreferrer">{g.ofc_url.replace("https://onefulfillcenter.com", "") || "/"}</a> : <span className={s.muted}>None</span>}</td><td className={s.num}>{g.v}</td><td className={s.muted}>n/a</td><td>{g.intent}</td><td className={s.num}>{g.rel}%</td><td className={s.wrapCell}>{g.action}<br /><span className={s.muted}>{g.why}</span></td><td className={s.num}>{g.prio.toFixed(0)} <Pill text={g.pclass} cls={PR_CLS[g.pclass]} /></td></tr>)}</tbody>
          </table>
        </div>
        <Pager page={page} pages={Math.ceil(rows.length / PAGE)} set={setPage} />
      </div>
    </section>
  );
}

/* =====================================================================================================
   Module G - Keyword clustering / pillars
===================================================================================================== */
export function PillarsTab() {
  const [d, err] = useResearch(); const [sel, setSel] = useState("");
  if (!d) return <section className={s.section}><div className={s.card}><Loading err={err} what="pillars" /></div></section>;
  const p = d.pillars.find((x) => x.pillar === sel) || d.pillars[0];
  return (
    <section className={s.section}>
      <div className={s.grid2}>
        <div className={s.card}>
          <h2 className={s.h2}>Cluster coverage</h2>
          <p className={s.muted}>Share of each pillar's validated keywords that map to an existing OneFulfillCenter page. Pillars at 0% have no page yet (pricing, shipping, industries).</p>
          <HBarChart bars={d.pillars.map((x) => ({ label: x.pillar, value: x.coverage_mapped, note: `${x.coverage_content}% in page copy` }))} label="Coverage % by pillar" format={(v) => `${v}%`} />
        </div>
        <div className={s.card}>
          <h2 className={s.h2}>Validated keywords per pillar</h2>
          <HBarChart bars={d.pillars.map((x) => ({ label: x.pillar, value: x.total, overlay: x.high }))} label="Validated keywords per pillar, high-priority overlaid" color="var(--s2)" />
          <p className={s.muted}>Dark segment = high or medium-high priority.</p>
        </div>
      </div>
      <div className={s.card}>
        <div className={s.controls}><Sel id="pl" label="Pillar" value={p.pillar} set={setSel} options={d.pillars.map((x) => x.pillar)} /></div>
        <dl className={s.dl}>
          <dt>Pillar page</dt><dd>{p.url ? <a href={p.url} target="_blank" rel="noreferrer">{p.page_name}</a> : <>{p.page_name} <Pill text="No page yet" cls={s.no} /></>}</dd>
          <dt>Primary keyword</dt><dd><b>{p.primary}</b> ({p.primary_v}/mo)</dd>
          <dt>Coverage</dt><dd>{p.coverage_mapped}% mapped to an existing URL · {p.coverage_content}% of keywords appear in that page's copy · {fmt(p.total)} validated keywords</dd>
          <dt>Supporting keywords</dt><dd>{p.supporting.map((x) => <Fragment key={x.k}><span className={s.chip}>{x.k} · {x.v}</span> </Fragment>)}</dd>
          <dt>Related questions</dt><dd><ul className={s.list}>{p.questions.map((x) => <li key={x}>{x}</li>)}</ul></dd>
          <dt>Suggested blog titles</dt><dd><ul className={s.list}>{p.blogs.map((b) => <li key={b.id}>{b.title} <span className={s.muted}>({b.month}, {b.action.toLowerCase()})</span></li>)}</ul></dd>
          <dt>Internal links</dt><dd><ul className={s.list}>{p.links.map((x) => <li key={x}>{x}</li>)}</ul></dd>
        </dl>
      </div>
    </section>
  );
}

/* =====================================================================================================
   Module H - Blog content planner (2027 editorial calendar)
===================================================================================================== */
export function BlogTab() {
  const [d, err] = useResearch(); const writable = useWritable();
  const [list, setList] = useState<Blog27[] | null>(null); const [month, setMonth] = useState(""); const [st, setSt] = useState(""); const [pil, setPil] = useState("");
  const [open, setOpen] = useState<string | null>(null); const [msg, setMsg] = useState(""); const [view, setView] = useState<"table" | "calendar">("calendar");
  useEffect(() => { if (d && !list) setList(d.blog); }, [d, list]);
  const save = useCallback(async (id: string, patch: { status?: string; date?: string }) => {
    try { await api("blog", { id, ...patch }); setList((l) => l && l.map((b) => (b.id === id ? { ...b, ...(patch.status ? { status: patch.status } : {}), ...(patch.date ? { publish_date: patch.date, month: patch.date.slice(0, 7) } : {}) } : b))); setMsg("Saved"); }
    catch (e) { setMsg(`Not saved: ${(e as Error).message}`); }
  }, []);
  if (!d || !list) return <section className={s.section}><div className={s.card}><Loading err={err} what="blog plan" /></div></section>;
  const months = Array.from(new Set(list.map((b) => b.month))).sort();
  const rows = list.filter((b) => (!month || b.month === month) && (!st || b.status === st) && (!pil || b.pillar === pil)).sort((a, b) => a.publish_date.localeCompare(b.publish_date));
  const per = months.map((m) => ({ label: new Date(`${m}-01T12:00:00`).toLocaleString("en-US", { month: "short", year: "numeric" }), value: list.filter((b) => b.month === m).length }));
  return (
    <section className={s.section}>
      <div className={s.grid2}>
        <div className={s.card}>
          <h2 className={s.h2}>2027 blog content planner</h2>
          <p className={s.muted}>{list.length} topics with real Keyword Planner demand ({d.stats.blog_new} new posts, {list.length - d.stats.blog_new} updates to existing posts), about {Math.round(list.length / 12)} a month — fewer than 8–10/month because variations with the same search intent are merged into one article and topics without data are dropped. Word counts are format defaults, not SERP measurements; keyword difficulty is not available.</p>
          <ReadOnlyNote writable={writable} />
          {msg && <p className={s.muted} role="status">{msg}</p>}
        </div>
        <div className={s.card}><h2 className={s.h2}>Articles per month</h2><HBarChart bars={per} label="Planned articles per month in 2027" /></div>
      </div>
      <div className={s.card}>
        <div className={s.controls}>
          <Sel id="b-m" label="Month" value={month} set={setMonth} options={months} all="All of 2027" />
          <Sel id="b-s" label="Status" value={st} set={setSt} options={BLOG_STATUSES} all="All statuses" />
          <Sel id="b-p" label="Pillar" value={pil} set={setPil} options={d.categories} all="All pillars" />
          <Sel id="b-v" label="View" value={view} set={(v) => setView(v as "table" | "calendar")} options={["calendar", "table"]} />
          <button className={s.btn} onClick={() => download("blog-calendar-2027.csv", toCsv(["Publish date", "Title", "Pillar", "Primary keyword", "Searches/mo", "Secondary keywords", "Long-tail keywords", "Intent", "Funnel", "Keyword difficulty", "Competitor gap", "Word count", "H2 outline", "FAQs", "Target service page", "Priority", "Action", "Status"], rows.map((b) => [b.publish_date, b.title, b.pillar, b.primary, b.v, b.secondary.join("; "), b.longtail.join("; "), b.intent, b.fs, "Not available", b.gap, b.words, b.h2.join(" | "), b.faqs.join(" | "), b.links.service_name, b.score, b.action, b.status])))}>Export CSV</button>
        </div>
        {view === "calendar" ? (
          <div className={s.calendar}>
            {months.filter((m) => !month || m === month).map((m) => (
              <div key={m} className={s.card}>
                <h3 className={s.h3}>{new Date(`${m}-01T12:00:00`).toLocaleString("en-US", { month: "long", year: "numeric" })}</h3>
                <ul className={s.list}>{rows.filter((b) => b.month === m).map((b) => <li key={b.id}><button className={s.linkBtn} onClick={() => setOpen(b.id)}>{b.title}</button> <Pill text={b.status} cls={b.status === "Published" ? s.yes : b.status === "Updating" ? s.part : ""} /></li>)}</ul>
              </div>
            ))}
          </div>
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead><tr><th>Publish</th><th>Blog title</th><th>Primary keyword</th><th>Secondary keywords</th><th className={s.num}>Searches / mo</th><th>Intent</th><th className={s.num}>Priority</th><th>Competitor gap</th><th>Status</th></tr></thead>
              <tbody>{rows.map((b) => (
                <tr key={b.id}>
                  <td className={s.nowrap}>{writable ? <input aria-label={`Publish date for ${b.title}`} type="date" className={s.input} value={b.publish_date} min="2027-01-01" max="2027-12-31" onChange={(e) => e.target.value && save(b.id, { date: e.target.value })} /> : b.publish_date}</td>
                  <td className={s.wrapCell}><button className={s.linkBtn} onClick={() => setOpen(b.id)}>{b.title}</button><br /><span className={s.muted}>{b.action}</span></td>
                  <td className={s.kw}>{b.primary}</td><td className={s.wrapCell}>{b.secondary.slice(0, 4).join(", ")}</td><td className={s.num}>{b.v}</td><td>{b.intent}</td><td className={s.num}>{b.score.toFixed(0)}</td><td className={s.wrapCell}>{b.gap}</td>
                  <td>{writable ? <select aria-label={`Status for ${b.title}`} className={s.select} value={b.status} onChange={(e) => save(b.id, { status: e.target.value })}>{BLOG_STATUSES.map((x) => <option key={x}>{x}</option>)}</select> : <Pill text={b.status} />}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </div>
      {open && (() => { const b = list.find((x) => x.id === open)!; return (
        <div className={s.drawerBack} onClick={() => setOpen(null)} role="presentation">
          <aside className={s.drawer} role="dialog" aria-modal="true" aria-label={`Brief: ${b.title}`} onClick={(e) => e.stopPropagation()}>
            <div className={s.drawerHead}><h2 className={s.h2}>{b.title}</h2><button className={s.btn} onClick={() => setOpen(null)} autoFocus>Close</button></div>
            <div className={s.controls}><Pill text={b.status} /><Pill text={b.intent} /><Pill text={b.fs} /><Pill text={b.format} /><span className={s.muted}>Publish {b.publish_date}</span></div>
            {writable && <div className={s.controls}><Sel id="bd-s" label="Status" value={b.status} set={(v) => save(b.id, { status: v })} options={BLOG_STATUSES} /></div>}
            <dl className={s.dl}>
              <dt>Suggested H1</dt><dd>{b.h1}</dd>
              <dt>Primary keyword</dt><dd><b>{b.primary}</b> — {b.v}/mo · Ads competition {dash(b.comp)}</dd>
              <dt>Secondary keywords</dt><dd>{b.secondary.join(", ") || "—"}</dd>
              <dt>Long-tail keywords</dt><dd>{b.longtail.join(", ") || "—"}</dd>
              <dt>Topic demand</dt><dd>{fmt(b.cluster_volume)} searches/mo across {b.kw_count} keywords</dd>
              <dt>Ranking difficulty</dt><dd className={s.muted}>Not available (no organic keyword difficulty source)</dd>
              <dt>Content gap</dt><dd>{b.gap}{b.existing_url && <> · <a href={b.existing_url} target="_blank" rel="noreferrer">existing post</a></>}</dd>
              <dt>Competitor references</dt><dd>{b.refs.length ? <ul className={s.list}>{b.refs.map((u) => <li key={u}><a href={u} target="_blank" rel="noreferrer">{u.replace(/^https?:\/\//, "")}</a></li>)}</ul> : "None found in the page-1 snapshot or competitor sites"}</dd>
              <dt>Word count</dt><dd>{b.words} <span className={s.muted}>({b.words_basis})</span></dd>
              <dt>H2 outline</dt><dd><ol className={s.list}>{b.h2.map((h) => <li key={h}>{h}</li>)}</ol></dd>
              <dt>FAQs (real queries)</dt><dd>{b.faqs.length ? <ul className={s.list}>{b.faqs.map((f) => <li key={f}>{f}</li>)}</ul> : "—"}</dd>
              <dt>Internal links</dt><dd><ul className={s.list}>{b.links.service && <li>Service page: <a href={b.links.service} target="_blank" rel="noreferrer">{b.links.service_name}</a></li>}{!b.links.service && <li>Target: {b.links.service_name}</li>}{b.links.siblings.map((x) => <li key={x.id}>Related post: {x.title}</li>)}{b.links.pricing && <li>3PL pricing page (when published)</li>}</ul></dd>
              <dt>Priority score</dt><dd>{b.score.toFixed(0)} <span className={s.muted}>(volume-weighted provisional score of the topic's keywords + topic demand + 5 if no OFC post exists)</span></dd>
            </dl>
          </aside>
        </div>); })()}
    </section>
  );
}

/* =====================================================================================================
   Module I - Google Keyword Planner import
===================================================================================================== */
export function ImportTab() {
  const [d, err] = useResearch(); const writable = useWritable(); const [rows] = useKw27();
  const [file, setFile] = useState(""); const [parsed, setParsed] = useState<Parsed | null>(null); const [map, setMap] = useState<Record<FieldKey, number> | null>(null);
  const [meta, setMeta] = useState({ name: "", collected: new Date().toISOString().slice(0, 10), location: "United States", language: "English", network: "Google Search", seeds: "" });
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const v: Validation | null = useMemo(() => (parsed && map ? normalize(parsed, map, file) : null), [parsed, map, file]);
  const existing = useMemo(() => new Map((rows || []).map((o) => [o.k, o])), [rows]);
  if (!d) return <section className={s.section}><div className={s.card}><Loading err={err} what="import settings" /></div></section>;
  const onFile = async (f: File) => {
    setMsg(""); setFile(f.name);
    const buf = await f.arrayBuffer(); const b = new Uint8Array(buf);
    const text = b[0] === 0xff && b[1] === 0xfe ? new TextDecoder("utf-16le").decode(buf) : new TextDecoder("utf-8").decode(buf);
    const p = locate(text);
    if (!p) { setParsed(null); setMap(null); setMsg("No 'Keyword' header row found — this does not look like a Keyword Planner export."); return; }
    setParsed(p); setMap(guessMapping(p.header));
    if (!meta.name) setMeta((m) => ({ ...m, name: p.title || f.name.replace(/\.csv$/i, "") }));
  };
  const stats = v ? { total: v.rows.length, isNew: v.rows.filter((r) => !existing.has(r.keyword)).length, changed: v.rows.filter((r) => { const o = existing.get(r.keyword); return o && o.n !== r.avg; }).length } : null;
  const commit = async () => {
    if (!v || !v.rows.length) return;
    setBusy(true);
    try {
      const j = await api<{ id: string; rows: number }>("import", { ...meta, file, period: parsed?.period, method: "Manual CSV import (dashboard)", volume_type: volumeType(v.rows), seeds: meta.seeds.split(/[,\n]/), rows: v.rows, errors: [...v.errors, ...v.dupes.map((k) => `Duplicate in file: ${k}`)] });
      setMsg(`Saved as new research run ${j.id} (${j.rows} rows). Existing runs were not changed. Rebuild in the History tab to add it to the dashboard.`);
      setParsed(null); setMap(null); setFile("");
    } catch (e) { setMsg(`Import failed: ${(e as Error).message}`); }
    setBusy(false);
  };
  return (
    <section className={s.section}>
      <div className={s.grid2}>
        <div className={s.card}>
          <h2 className={s.h2}>Connections</h2>
          <ul className={s.list}>{d.integrations.map((x) => <li key={x.name}><b>{x.name}</b> <Pill text={x.status} cls={x.status.startsWith("Connected") ? s.yes : s.no} /><br /><span className={s.muted}>{x.detail}</span></li>)}</ul>
        </div>
        <div className={s.card}>
          <h2 className={s.h2}>How imports are stored</h2>
          <ul className={`${s.list} ${s.muted}`}>
            <li>Each import becomes a new research run with its date, location, language and network. Earlier runs are never overwritten.</li>
            <li>Volumes, bids and competition are kept exactly as exported; blank or “--” stays empty (null), never 0.</li>
            <li>Bucketed exports (accounts without ad spend) are detected and labelled; the newest English run supplies each keyword's current metrics, older values stay in its history.</li>
          </ul>
          <ReadOnlyNote writable={writable} />
        </div>
      </div>
      {writable && (
        <div className={s.card}>
          <h2 className={s.h2}>Import a Keyword Planner CSV</h2>
          <div className={s.controls}>
            <label className={s.btn}>Choose CSV<input type="file" accept=".csv,text/csv" hidden onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} /></label>
            <span className={s.muted}>{file || "Keyword ideas or plan historical metrics export (CSV, UTF-8 or UTF-16)"}</span>
          </div>
          {parsed && map && v && stats && <>
            <h3 className={s.h3}>Research settings</h3>
            <div className={s.controls}>
              <label className={s.label} htmlFor="im-n">Run name<input id="im-n" className={s.input} value={meta.name} onChange={(e) => setMeta({ ...meta, name: e.target.value })} /></label>
              <label className={s.label} htmlFor="im-d">Collected on<input id="im-d" type="date" className={s.input} value={meta.collected} onChange={(e) => setMeta({ ...meta, collected: e.target.value })} /></label>
              <label className={s.label} htmlFor="im-l">Location<input id="im-l" className={s.input} value={meta.location} onChange={(e) => setMeta({ ...meta, location: e.target.value })} /></label>
              <label className={s.label} htmlFor="im-g">Language<input id="im-g" className={s.input} value={meta.language} onChange={(e) => setMeta({ ...meta, language: e.target.value })} /></label>
              <label className={s.label} htmlFor="im-s">Seeds used (comma separated)<input id="im-s" className={s.input} value={meta.seeds} onChange={(e) => setMeta({ ...meta, seeds: e.target.value })} /></label>
            </div>
            <p className={s.muted}>File period: {parsed.period || "not stated"} · {parsed.header.length} columns · volume type detected: <b>{volumeType(v.rows)}</b></p>
            <h3 className={s.h3}>Column mapping</h3>
            <div className={s.controls}>
              {FIELDS.map((f) => (
                <label key={f.key} className={s.label} htmlFor={`map-${f.key}`}>{f.label}{f.required && " *"}
                  <select id={`map-${f.key}`} className={s.select} value={map[f.key]} onChange={(e) => setMap({ ...map, [f.key]: Number(e.target.value) })}>
                    <option value={-1}>(not in file)</option>{parsed.header.map((h, i) => <option key={i} value={i}>{h}</option>)}
                  </select>
                </label>
              ))}
            </div>
            <h3 className={s.h3}>Validation</h3>
            <div className={s.kpis}>
              <Kpi label="Rows to import" value={fmt(stats.total)} note={`${v.skipped} aggregate rows skipped`} />
              <Kpi label="New keywords" value={fmt(stats.isNew)} note="not in any earlier run" />
              <Kpi label="Already known" value={fmt(stats.total - stats.isNew)} note={`${stats.changed} with a different volume (history kept)`} />
              <Kpi label="Duplicates in file" value={fmt(v.dupes.length)} note="first occurrence kept" />
            </div>
            {v.errors.length > 0 && <details className={`${s.note}`}><summary>{v.errors.length} validation messages</summary><ul className={s.list}>{v.errors.slice(0, 100).map((e, i) => <li key={i}>{e}</li>)}</ul></details>}
            <h3 className={s.h3}>Preview (first 50 rows)</h3>
            <div className={s.tableWrap}>
              <table className={s.table}><thead><tr><th>Keyword</th><th className={s.num}>Avg. monthly</th><th>Competition</th><th className={s.num}>Index</th><th className={s.num}>Bid low</th><th className={s.num}>Bid high</th><th>3-mo</th><th>YoY</th><th>Status</th></tr></thead>
                <tbody>{v.rows.slice(0, 50).map((r) => { const o = existing.get(r.keyword); return <tr key={r.keyword}><td className={s.kw}>{r.keyword}</td><td className={s.num}>{fmt(r.avg)}</td><td>{dash(r.comp)}</td><td className={s.num}>{dash(r.comp_idx)}</td><td className={s.num}>{money(r.bid_low)}</td><td className={s.num}>{money(r.bid_high)}</td><td>{dash(r.m3)}</td><td>{dash(r.yoy)}</td><td>{!o ? <Pill text="New" cls={s.yes} /> : o.n !== r.avg ? <Pill text={`Changed (was ${o.v})`} cls={s.part} /> : <Pill text="Same" />}</td></tr>; })}</tbody>
              </table>
            </div>
            <div className={s.controls}><button className={`${s.btn} ${s.btnPrimary}`} disabled={busy || !v.rows.length || map.keyword < 0 || map.avg < 0} onClick={commit}>{busy ? "Saving…" : `Save ${fmt(v.rows.length)} rows as a new research run`}</button></div>
          </>}
          {msg && <p className={s.note} role="status">{msg}</p>}
        </div>
      )}
    </section>
  );
}

/* =====================================================================================================
   Module J - Research history
===================================================================================================== */
export function HistoryTab() {
  const [d, err] = useResearch(); const [rows] = useKw27(); const writable = useWritable();
  const [a, setA] = useState(""); const [b, setB] = useState(""); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const cmp = useMemo(() => {
    if (!d || !rows || a === "" || b === "") return null;
    const ia = Number(a), ib = Number(b);
    const both = rows.filter((o) => o.h?.some((x) => x[0] === ia) && o.h?.some((x) => x[0] === ib)).map((o) => ({ k: o.k, va: o.h!.find((x) => x[0] === ia)![1], vb: o.h!.find((x) => x[0] === ib)![1] }));
    return { both, changed: both.filter((x) => x.va !== x.vb) };
  }, [d, rows, a, b]);
  if (!d) return <section className={s.section}><div className={s.card}><Loading err={err} what="research history" /></div></section>;
  const rebuild = async () => { setBusy(true); setMsg("Rebuilding… (about a minute)"); try { const j = await api<{ output: string }>("rebuild", {}); setMsg(`Rebuilt. Reload the page to see new data.\n${j.output}`); } catch (e) { setMsg(`Rebuild failed: ${(e as Error).message}`); } setBusy(false); };
  return (
    <section className={s.section}>
      <div className={s.card}>
        <h2 className={s.h2}>Research history</h2>
        <p className={s.muted}>Every Keyword Planner collection is stored as its own run in <code>seo-research/runs/</code> and never overwritten. Errors and searches that failed are recorded, not skipped.</p>
        {writable && <div className={s.controls}><button className={`${s.btn} ${s.btnPrimary}`} disabled={busy} onClick={rebuild}>Rebuild dashboard data from all runs</button></div>}
        {msg && <pre className={s.pre} role="status">{msg}</pre>}
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead><tr><th>Research run ID</th><th>Date</th><th>Seeds</th><th>Targeting</th><th>Source</th><th className={s.num}>Discovered</th><th className={s.num}>Validated</th><th className={s.num}>Gaps</th><th>Volume type</th><th>Errors</th><th>Status</th></tr></thead>
            <tbody>{d.runs.map((r) => (
              <tr key={r.id}>
                <td className={s.kw}>{r.id}<br /><span className={s.muted}>{r.name}</span></td><td className={s.nowrap}>{r.collected}</td>
                <td className={s.wrapCell}>{r.seeds.length} seeds<details><summary className={s.muted}>show</summary>{r.seeds.slice(0, 120).join(", ")}{r.seeds.length > 120 ? "…" : ""}</details></td>
                <td>{r.location}<br />{r.language} · {r.network}<br /><span className={s.muted}>{r.period}</span></td><td className={s.wrapCell}>{r.source}<br /><span className={s.muted}>{r.method}</span></td>
                <td className={s.num}>{fmt(r.counts.unique_keywords)}<br /><span className={s.muted}>{fmt(r.counts.raw_rows)} rows</span></td><td className={s.num}>{fmt(r.validated)}</td><td className={s.num}>{fmt(r.gaps)}</td>
                <td>{r.volume_type}</td>
                <td className={s.wrapCell}>{r.errors.length ? <details><summary>{r.errors.length} recorded</summary><ul className={s.list}>{r.errors.map((e) => <li key={e}>{e}</li>)}</ul></details> : "None"}</td>
                <td><Pill text={r.status} cls={r.status === "completed" ? s.yes : s.part} /><br /><span className={s.muted}>{r.notes}</span></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>
      <div className={s.card}>
        <h2 className={s.h2}>Compare two runs</h2>
        <div className={s.controls}>
          <Sel id="h-a" label="Run A" value={a} set={setA} options={d.runs.map((_, i) => String(i))} all="Choose…" />
          <Sel id="h-b" label="Run B" value={b} set={setB} options={d.runs.map((_, i) => String(i))} all="Choose…" />
          <span className={s.muted}>{d.runs.map((r, i) => `${i} = ${r.id}`).join(" · ")}</span>
        </div>
        {cmp && <>
          <p className={s.muted}>{fmt(cmp.both.length)} keywords in both runs · {fmt(cmp.changed.length)} with a different value. Bucketed and rounded runs are not directly comparable (e.g. bucket 500 = 100–1K).</p>
          <div className={s.tableWrap}><table className={s.table}><thead><tr><th>Keyword</th><th className={s.num}>Run A</th><th className={s.num}>Run B</th></tr></thead>
            <tbody>{cmp.changed.slice(0, 300).map((x) => <tr key={x.k}><td className={s.kw}>{x.k}</td><td className={s.num}>{fmt(x.va)}</td><td className={s.num}>{fmt(x.vb)}</td></tr>)}</tbody></table></div>
        </>}
      </div>
    </section>
  );
}
