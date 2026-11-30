/**
 * Write API for the internal SEO dashboard (seeds, blog statuses, bulk categories, Keyword Planner CSV imports, rebuild).
 *
 * Storage is versioned JSON in the repo (seo-research/db, seo-research/runs). It only works in local development:
 * in production (Cloudflare Workers) there is no writable filesystem and the dashboard is public, so every write
 * returns 403 and the page stays read-only. Imports never overwrite a run: each one becomes a new run folder.
 */
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const WRITABLE = process.env.NODE_ENV !== "production" && process.env.SEO_DASHBOARD_WRITE !== "0";
const ok = (data: unknown) => NextResponse.json(data);
const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

async function fsx() {
  const fs = await import("node:fs/promises");
  const path = await import("node:path");
  const root = path.join(process.cwd(), "seo-research");
  const db = path.join(root, "db");
  const read = async <T,>(f: string, fallback: T): Promise<T> => { try { return JSON.parse(await fs.readFile(path.join(db, f), "utf8")) as T; } catch { return fallback; } };
  const write = async (f: string, v: unknown) => { await fs.mkdir(db, { recursive: true }); const p = path.join(db, f); await fs.writeFile(`${p}.tmp`, JSON.stringify(v, null, 1)); await fs.rename(`${p}.tmp`, p); };
  return { fs, path, root, read, write };
}

type Seed = { id: string; keyword: string; category: string; status: string; sources: string[]; notes: string; created: string; updated: string };
const today = () => new Date().toISOString().slice(0, 10);
const clean = (k: unknown) => String(k ?? "").replace(/[‘’]/g, "'").toLowerCase().replace(/\s+/g, " ").trim();

export async function GET(_req: Request, ctx: { params: Promise<{ action: string }> }) {
  const { action } = await ctx.params;
  if (action === "status") return ok({ writable: WRITABLE });
  if (!WRITABLE) return fail(403, "The deployed dashboard is read-only. Edit in local development.");
  const { read } = await fsx();
  if (action === "seeds") return ok({ seeds: await read<Seed[]>("seeds.json", []) });
  if (action === "blog") return ok({ blog: await read("blog-status.json", {}) });
  if (action === "overrides") return ok({ overrides: await read("keyword-overrides.json", {}) });
  return fail(404, "Unknown action");
}

export async function POST(req: Request, ctx: { params: Promise<{ action: string }> }) {
  const { action } = await ctx.params;
  if (!WRITABLE) return fail(403, "The deployed dashboard is read-only. Edit in local development.");
  let body: Record<string, unknown> = {};
  try { body = (await req.json()) as Record<string, unknown>; } catch { if (action !== "rebuild") return fail(400, "Body must be JSON"); }
  const { fs, path, root, read, write } = await fsx();

  if (action === "seeds") {
    // body: { op: "create" | "update" | "delete" | "import", seed?, id?, seeds? }
    const seeds = await read<Seed[]>("seeds.json", []);
    const next = () => `s${String(seeds.reduce((m, x) => Math.max(m, Number(x.id.slice(1)) || 0), 0) + 1).padStart(4, "0")}`;
    const op = String(body.op || "");
    if (op === "create" || op === "import") {
      const list = (op === "create" ? [body.seed] : (body.seeds as unknown[]) || []) as Partial<Seed>[];
      let added = 0, dup = 0;
      for (const s of list) {
        const keyword = clean(s?.keyword);
        if (!keyword || keyword.length > 80) continue;
        if (seeds.some((x) => x.keyword === keyword)) { dup++; continue; }
        seeds.push({ id: next(), keyword, category: String(s?.category || "Unassigned"), status: String(s?.status || ""), sources: [op === "import" ? "CSV import" : "Added in dashboard"], notes: String(s?.notes || ""), created: today(), updated: today() });
        added++;
      }
      await write("seeds.json", seeds);
      return ok({ seeds, added, duplicates: dup });
    }
    const i = seeds.findIndex((x) => x.id === body.id);
    if (i < 0) return fail(404, "Seed not found");
    if (op === "update") {
      const patch = (body.seed || {}) as Partial<Seed>;
      if (patch.keyword !== undefined) {
        const k = clean(patch.keyword);
        if (!k) return fail(400, "Keyword cannot be empty");
        if (seeds.some((x, j) => j !== i && x.keyword === k)) return fail(409, "That seed already exists");
        seeds[i].keyword = k;
      }
      for (const f of ["category", "status", "notes"] as const) if (patch[f] !== undefined) seeds[i][f] = String(patch[f]);
      seeds[i].updated = today();
      await write("seeds.json", seeds);
      return ok({ seeds });
    }
    if (op === "delete") { seeds.splice(i, 1); await write("seeds.json", seeds); return ok({ seeds }); }
    return fail(400, "Unknown op");
  }

  if (action === "blog") {
    const st = await read<Record<string, { status?: string; date?: string; updated?: string }>>("blog-status.json", {});
    const id = String(body.id || "");
    if (!id) return fail(400, "id required");
    st[id] = { ...st[id], ...(body.status ? { status: String(body.status) } : {}), ...(body.date ? { date: String(body.date) } : {}), updated: today() };
    await write("blog-status.json", st);
    return ok({ blog: st });
  }

  if (action === "keywords") {
    // bulk categorisation: { keywords: string[], category: string } (stored as overrides; applied on the next rebuild)
    const ov = await read<Record<string, { category?: string; updated?: string }>>("keyword-overrides.json", {});
    const kws = ((body.keywords as unknown[]) || []).map(clean).filter(Boolean);
    if (!kws.length || !body.category) return fail(400, "keywords and category required");
    for (const k of kws) ov[k] = { ...ov[k], category: String(body.category), updated: today() };
    await write("keyword-overrides.json", ov);
    return ok({ updated: kws.length });
  }

  if (action === "import") {
    // { name, collected, location, language, network, method, period, file, volume_type, seeds, rows, errors }
    const rows = body.rows as unknown[];
    if (!Array.isArray(rows) || !rows.length) return fail(400, "No rows to import");
    const date = /^\d{4}-\d{2}-\d{2}$/.test(String(body.collected)) ? String(body.collected) : today();
    const slug = String(body.name || "import").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "import";
    let id = `run-${date}-${slug}`;
    const runs = path.join(root, "runs");
    for (let n = 2; ; n++) { try { await fs.access(path.join(runs, id)); id = `run-${date}-${slug}-${n}`; } catch { break; } }
    await fs.mkdir(path.join(runs, id), { recursive: true });
    const file = String(body.file || "upload.csv");
    const meta = {
      id, name: String(body.name || "Keyword Planner CSV import"), collected: date, created_at: new Date().toISOString().slice(0, 19) + "+00:00",
      period: String(body.period || ""), location: String(body.location || "United States"), language: String(body.language || "English"), network: String(body.network || "Google Search"),
      currency: "USD", source: "Google Keyword Planner", method: String(body.method || "Manual CSV import (dashboard)"), volume_type: String(body.volume_type || "unknown"),
      seeds: ((body.seeds as unknown[]) || []).map(clean).filter(Boolean),
      files: [{ file, export: file.replace(/\.csv$/i, ""), rows: rows.length, seeds: ((body.seeds as unknown[]) || []).map(clean).filter(Boolean) }],
      counts: { raw_rows: rows.length, unique_keywords: rows.length }, errors: ((body.errors as unknown[]) || []).map(String).slice(0, 500),
      status: "imported - rebuild pending", notes: "Imported through the dashboard. Existing runs were not modified.",
    };
    const out = rows.map((r) => ({ ...(r as object), export: meta.files[0].export, also_in: [] }));
    await fs.writeFile(path.join(runs, id, "rows.json"), JSON.stringify(out));
    await fs.writeFile(path.join(runs, id, "meta.json"), JSON.stringify(meta, null, 1));
    return ok({ id, rows: rows.length });
  }

  if (action === "rebuild") {
    const { execFile } = await import("node:child_process");
    const script = path.join(root, "2027", "build_2027.py");
    const res = await new Promise<{ code: number; out: string }>((resolve) => {
      execFile("python3", [script], { cwd: process.cwd(), timeout: 600_000, maxBuffer: 8 * 1024 * 1024 }, (err, stdout, stderr) =>
        resolve({ code: err ? 1 : 0, out: (stdout + "\n" + stderr).trim().split("\n").slice(-12).join("\n") }));
    });
    // mark imported runs as completed once they are part of a successful build
    if (res.code === 0) {
      for (const d of await fs.readdir(path.join(root, "runs"))) {
        const mp = path.join(root, "runs", d, "meta.json");
        try { const m = JSON.parse(await fs.readFile(mp, "utf8")); if (m.status === "imported - rebuild pending") { m.status = "completed"; await fs.writeFile(mp, JSON.stringify(m, null, 1)); } } catch { /* skip */ }
      }
    }
    return res.code === 0 ? ok({ output: res.out }) : fail(500, res.out);
  }
  return fail(404, "Unknown action");
}
