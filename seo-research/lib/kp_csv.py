"""Parse Google Keyword Planner CSV exports (idea exports and plan 'historical metrics' exports) into normalized rows.

Keeps Keyword Planner values exactly as exported: unknown values stay None (never 0), percent strings are kept
as text, and the 12 monthly columns are kept per month. This mirrors the parser in the dashboard import screen
(src/components/seo-dashboard/kpImport.ts), so manual CSV imports and these scripted imports produce the same rows."""
import csv, io, re

MONTHS = {m: i + 1 for i, m in enumerate("Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split())}
BUCKETS = {0, 5, 50, 500, 5000, 50000, 500000, 5000000}


def clean_kw(k):
    k = k.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"').lower()
    return re.sub(r"\s+", " ", k).strip()


def num(v):
    if v is None:
        return None
    v = str(v).strip().replace(",", "")
    if v in ("", "--", "—"):
        return None
    try:
        return float(v)
    except ValueError:
        return None


def month_key(h):
    """'Searches: Nov 2025' -> '2025-11'"""
    m = re.match(r"Searches:\s*([A-Z][a-z]{2})\s+(\d{4})", h)
    return f"{m.group(2)}-{MONTHS[m.group(1)]:02d}" if m else None


def parse(text, source_file=""):
    """Returns (title, period, rows, errors). Each row: keyword, currency, avg, m3, yoy, comp, comp_idx, bid_low, bid_high, months{YYYY-MM: n}."""
    data = list(csv.reader(io.StringIO(text)))
    errors = []
    hi = next((i for i, x in enumerate(data) if x and x[0].strip() == "Keyword"), None)
    if hi is None:
        return "", "", [], ["No 'Keyword' header row found - is this a Keyword Planner export?"]
    title = data[0][0] if hi > 0 and data[0] else ""
    period = data[1][0] if hi > 1 and data[1] else ""
    hdr = [h.strip() for h in data[hi]]
    if "Avg. monthly searches" not in hdr:
        errors.append("Column 'Avg. monthly searches' missing")
    rows, seen = [], set()
    for n, x in enumerate(data[hi + 1:], start=hi + 2):
        if not x or not x[0].strip():
            continue  # plan exports carry aggregate rows with an empty keyword
        d = dict(zip(hdr, x))
        k = clean_kw(d["Keyword"])
        if k in seen:
            errors.append(f"Line {n}: duplicate keyword '{k}' in file (kept first)")
            continue
        seen.add(k)
        avg = num(d.get("Avg. monthly searches"))
        idx = num(d.get("Competition (indexed value)"))
        rows.append(dict(
            keyword=k, currency=d.get("Currency", "") or "USD", avg=None if avg is None else int(avg),
            m3=(d.get("Three month change") or "").strip(), yoy=(d.get("YoY change") or "").strip(),
            comp=(d.get("Competition") or "").strip(), comp_idx=None if idx is None else int(idx),
            bid_low=num(d.get("Top of page bid (low range)")), bid_high=num(d.get("Top of page bid (high range)")),
            months={mk: (None if num(d.get(h)) is None else int(num(d.get(h)))) for h in hdr if (mk := month_key(h))},
            source_file=source_file,
        ))
    return title, period, rows, errors


def volume_type(rows):
    """Keyword Planner shows bucketed ranges to accounts without active spend; detect that from the values themselves."""
    vals = [r["avg"] for r in rows if r["avg"] is not None]
    if not vals:
        return "unknown"
    return "bucketed" if all(v in BUCKETS for v in vals) else "rounded"
