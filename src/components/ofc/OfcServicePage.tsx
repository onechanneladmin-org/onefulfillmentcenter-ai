"use client";

import { useEffect, useRef, type ReactNode } from "react";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import { HeroQuoteForm, QuoteForm, QUOTE_SERVICES_EVENT } from "./QuoteForms";
import { useHomeEffects } from "./useHomeEffects";
import HeroStage from "./sections/HeroStage";
import TrustMarquee from "./sections/TrustMarquee";
import SoftwareSection from "./sections/SoftwareSection";
import CompareSection from "./sections/CompareSection";
import IndustriesSection from "./sections/IndustriesSection";
import { FEATURE_ICONS } from "./sections/featureIcons";
import "@/styles/ofc-site.css";
import "@/styles/ofc-service.css";
import { imgSize } from "@/data/imageSizes";

type Point = { title: string; copy: string };
type Link = { label: string; href: string };

/** Extra content sections, rendered in order after the features. */
export type OfcBlock =
  | { type: "cards"; id?: string; kicker: string; title: ReactNode; intro?: string; items: { title: string; copy?: string }[]; groups?: { title: string; items: string[] }[]; groupsLabel?: string; chips?: string[] }
  | { type: "why"; id?: string; kicker: string; title: ReactNode; items: Point[]; table: { head: [string, string, string]; rows: string[][] } }
  | { type: "steps"; id?: string; kicker: string; title: ReactNode; items: Point[] };

/** Everything a service or solution page shows. Optional blocks are skipped when absent. */
export type OfcServiceContent = {
  name: string;
  badge: string;
  h1: ReactNode;
  lead: string;
  /** short trust labels shown under the hero form */
  heroChips?: string[];
  heroLinks?: Link[];
  heroImage: string;
  /** the page's own foreground photo in the hero (unique per page) */
  heroPhoto: { src: string; alt: string };
  /** quote-form service checkbox(es) to preselect from this page's CTAs */
  quoteService?: string;
  /** word-highlight statement; wrap highlighted phrases in *asterisks* */
  statement?: string;
  statementKicker?: string;
  statementQuestion?: string;
  problems?: { title: ReactNode; intro: string; groups: { title: string; items: string[] }[] };
  stories?: { kicker: string; title: ReactNode; intro: string; items: (Point & { badge: string; image: string; alt: string; subtitle?: string })[] };
  highlights?: { kicker: string; title: ReactNode; intro: string; items: Point[]; images?: { src: string; alt: string }[] };
  blocks?: OfcBlock[];
  process?: { title: ReactNode; intro: string; steps: (Point & { tags?: string[] })[]; images: { src: string; alt: string; caption?: string }[]; link?: Link };
  features?: { title: ReactNode; intro: string; items: (Point & { items?: string[] })[]; images: string[] };
  whoIntro?: string;
  pricing?: string;
  pricingTitle?: string;
  pricingLists?: { title: string; items: string[] }[];
  faqTitle?: ReactNode;
  relatedTitle?: ReactNode;
  faqs?: { q: string; a: string }[];
  related?: { name: string; href: string; image: string; copy: string }[];
  closing?: { title: ReactNode; copy: string; link?: Link };
};

const PRICE_LINES: [string, string][] = [
  ["Receiving", "Counting and checking your inbound stock"],
  ["Storage", "Shelf, bin or pallet space you use"],
  ["Pick & pack", "Per order and per item picked"],
  ["Packaging", "Boxes, mailers and inserts"],
  ["Shipping", "Carrier rates compared on every order"],
  ["FBA prep", "Labeling, bagging and bundling per unit"],
  ["Kitting", "Sets and multi-packs assembled"],
  ["Returns", "Inspection, grading and restocking"],
];

const BADGE_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 8l-9-5-9 5 9 5 9-5z" /><path d="M3 8v8l9 5 9-5V8" /><path d="M12 13v8" /></svg>
);

/** Service / solution page in the home page design: same hero stage, animations, sections, forms, header and footer. */
export default function OfcServicePage({ c }: { c: OfcServiceContent }) {
  const root = useRef<HTMLDivElement>(null);
  useHomeEffects(root);
  useEffect(() => {
    const el = document.documentElement;
    const prev = [el.style.scrollBehavior, el.style.scrollPaddingTop];
    el.style.scrollBehavior = "smooth"; el.style.scrollPaddingTop = "80px";
    return () => { el.style.scrollBehavior = prev[0]; el.style.scrollPaddingTop = prev[1]; };
  }, []);
  const sv = c.quoteService;
  useEffect(() => {
    // preselect this page's service on the quote form (its listener is registered by the child's effect, which runs first)
    if (sv) window.dispatchEvent(new CustomEvent(QUOTE_SERVICES_EVENT, { detail: sv.split(",").map((v) => v.trim()) }));
  }, [sv]);

  return (
    <div className="ofc ofc-root ofc-svc" ref={root}>
      <SiteHeader overlay />
      <main id="main">
        {/* HERO */}
        <section className="hero" aria-labelledby="hero-title">
          <div className="wrap hero-grid">
            <div className="hero-copy" data-enter="">
              <nav className="svc-crumb" aria-label="Breadcrumb">
                <a href="/">Home</a><span aria-hidden="true">/</span><span>Services</span><span aria-hidden="true">/</span><span aria-current="page">{c.name}</span>
              </nav>
              <span className="hero-badge"><span className="hb-ic" aria-hidden="true">{BADGE_ICON}</span>{c.badge}</span>
              <h1 id="hero-title">{c.h1}</h1>
              <p className="lead">{c.lead}</p>
              <HeroQuoteForm />
              <div className="hero-fine"><span>Free custom quote</span><span>No obligation</span></div>
              {c.heroLinks?.length ? <div className="svc-links">{c.heroLinks.map((l) => <a key={l.href} className="link" href={l.href}>{l.label}</a>)}</div> : null}
              {c.heroChips?.length ? <ul className="svc-chips">{c.heroChips.map((t) => <li key={t}>{t}</li>)}</ul> : null}
            </div>
          </div>
          <HeroStage image={c.heroImage} photo={c.heroPhoto} />
          <button className="motion-toggle" type="button" aria-pressed="false" aria-label="Pause hero animation"><svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg></button>
        </section>

        <TrustMarquee />

        {/* PROBLEMS */}
        {c.problems && (
          <section className="paths" id="overview" aria-labelledby="prob-title">
            <div className="wrap">
              <div className="sec-head">
                <div><span className="kicker">The problem</span><h2 id="prob-title">{c.problems.title}</h2></div>
                <p>{c.problems.intro}</p>
              </div>
              <div className="svc-prob-grid">
                {c.problems.groups.map((g, i) => (
                  <article className="svc-prob" key={g.title}>
                    <span className="svc-prob-n">{String(i + 1).padStart(2, "0")}</span>
                    <h3>{g.title}</h3>
                    <ul className="checks">{g.items.map((it) => <li key={it}>{it}</li>)}</ul>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* STORIES (image cards) */}
        {c.stories && (
          <section className="amazon" id="overview" aria-labelledby="story-title">
            <div className="wrap">
              <div className="sec-head">
                <div><span className="kicker">{c.stories.kicker}</span><h2 id="story-title">{c.stories.title}</h2></div>
                <p>{c.stories.intro}</p>
              </div>
              <div className="amz-grid svc-story-grid">
                {c.stories.items.map((s) => (
                  <article className="amz-card" key={s.title}>
                    <div className="amz-photo"><img {...imgSize(s.image)} src={s.image} alt={s.alt} loading="lazy" /><span className="badge">{s.badge}</span></div>
                    <div className="amz-body">
                      <h3>{s.title}</h3>
                      {s.subtitle ? <h4 className="svc-sub">{s.subtitle}</h4> : null}
                      <p>{s.copy}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* STATEMENT (word highlight) */}
        {c.statement && (
          <section className="statement" aria-label="In one sentence">
            <div className="stick"><div className="wrap">
              {c.statementKicker ? <span className="kicker">{c.statementKicker}</span> : null}
              {c.statementQuestion ? <h2 className="svc-q">{c.statementQuestion}</h2> : null}
              <p id="statement">{c.statement}</p>
            </div></div>
          </section>
        )}

        {/* HOW IT WORKS (pinned chapters) */}
        {c.process && (
          <section className="chapters" id="process" aria-labelledby="how-title">
            <div className="wrap">
              <div className="sec-head">
                <div><span className="kicker">How it works</span><h2 id="how-title">{c.process.title}</h2></div>
                <p>{c.process.intro}</p>
              </div>
              <div className="grid">
                <div className="ch-media" aria-hidden="true">
                  {c.process.steps.map((_, i) => {
                    const im = c.process!.images[i % c.process!.images.length];
                    return <img {...imgSize(im.src)} key={i} className={i === 0 ? "on" : undefined} src={im.src} alt="" loading="lazy" />;
                  })}
                  <span className="num">01</span>
                </div>
                <div className="ch-steps">
                  {c.process.steps.map((s, i) => {
                    const im = c.process!.images[i % c.process!.images.length];
                    return (
                      <article className={`ch-step${i === 0 ? " on" : ""}`} data-i={i} key={s.title}>
                        <div className="mob-img"><img {...imgSize(im.src)} src={im.src} alt={im.alt} loading="lazy" /></div>
                        <span className="n">STEP {String(i + 1).padStart(2, "0")}</span><h3>{s.title}</h3>
                        <p>{s.copy}</p>
                        {im.caption ? <p className="svc-cap">{im.caption}</p> : null}
                        {s.tags?.length ? <ul>{s.tags.map((t) => <li key={t}>{t}</li>)}</ul> : null}
                      </article>
                    );
                  })}
                </div>
              </div>
              <div className="stats">
                <div className="stat"><b>1–2 <em>day</em></b><span>ground delivery</span></div>
                <div className="stat"><b>99<em>%</em></b><span>of US customers reached</span></div>
                <div className="stat"><b>2 <em>PM</em></b><span>local same-day order cut-off</span></div>
              </div>
              {c.process.link ? <div className="center-cta"><a className="btn btn-primary" href={c.process.link.href}>{c.process.link.label}</a></div> : null}
            </div>
          </section>
        )}

        {/* FEATURES */}
        {c.features && (
          <section className="features" id="capabilities" aria-labelledby="feat-title">
            <div className="wrap">
              <div className="sec-head">
                <div><span className="kicker">Capabilities</span><h2 id="feat-title">{c.features.title}</h2></div>
                <p>{c.features.intro}</p>
              </div>
            </div>
            <div className="wrap">
              <ul className="feat-grid">
                {c.features.items.map((f, i) => (
                  <li className="feat" key={f.title}>
                    <div className="feat-ph"><img {...imgSize(c.features!.images[i % c.features!.images.length])} src={c.features!.images[i % c.features!.images.length]} alt="" loading="lazy" /><span className="shine"></span></div>
                    <div className="feat-body">
                      <div className="ic">{FEATURE_ICONS[i % FEATURE_ICONS.length]}</div>
                      <h3>{f.title}</h3>
                      <p>{f.copy}</p>
                      {f.items?.length ? <ul className="checks svc-feat-checks">{f.items.map((it) => <li key={it}>{it}</li>)}</ul> : null}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="wrap center-cta"><a className="btn btn-primary" href="#quote" data-service={sv}>Get a Free Quote</a><a className="btn btn-outline" href="tel:+18888150306">Call 1-888-815-0306</a></div>
          </section>
        )}

        {/* HIGHLIGHTS (pricing-style list) */}
        {c.highlights && (
          <section className="software svc-highlights" aria-labelledby="hl-title">
            <div className="wrap">
              <div className="pricing">
                <div className="pr-text">
                  <span className="kicker">{c.highlights.kicker}</span>
                  <h2 id="hl-title">{c.highlights.title}</h2>
                  <p>{c.highlights.intro}</p>
                  <a className="btn btn-primary" href="#quote" data-service={sv}>Get a Free Quote</a>
                </div>
                <div>
                  <ul className="pr-list">
                    {c.highlights.items.map((p) => <li key={p.title}><b>{p.title}</b><span>{p.copy}</span></li>)}
                  </ul>
                  {c.highlights.images?.length ? (
                    <div className="svc-hl-images">{c.highlights.images.map((im) => <img {...imgSize(im.src)} key={im.src} src={im.src} alt={im.alt} loading="lazy" />)}</div>
                  ) : null}
                </div>
              </div>
            </div>
          </section>
        )}

        {c.blocks?.map((b, bi) => <Block key={bi} b={b} sv={sv} />)}

        <SoftwareSection />
        <CompareSection />
        <IndustriesSection intro={c.whoIntro} />

        {/* PRICING + NEXT STEPS + FAQ */}
        <section className="software" id="faq" aria-labelledby="faq-title">
          <div className="wrap">
            <div className="pricing" id="pricing">
              <div className="pr-text">
                <span className="kicker">Pricing</span>
                <h2>{c.pricingTitle || "You only pay for the work we do"}</h2>
                <p>{c.pricing || "No warehouse lease, no staff, no software license. Your quote is built from these line items, priced for your products and volume, and every charge ties back to warehouse activity you can see in your dashboard."}</p>
                <a className="btn btn-primary" href="#quote" data-service={sv}>Get My Custom Pricing</a>
              </div>
              <ul className="pr-list">
                {PRICE_LINES.map(([b, s]) => <li key={b}><b>{b}</b><span>{s}</span></li>)}
              </ul>
            </div>
            {c.pricingLists?.length ? (
              <div className="svc-pr-lists">
                {c.pricingLists.map((l) => (
                  <div key={l.title}><h3>{l.title}</h3><ul className="svc-chips">{l.items.map((it) => <li key={it}>{it}</li>)}</ul></div>
                ))}
              </div>
            ) : null}
            <ol className="next" aria-label="What happens after you request a quote">
              <li><h3>Tell us about your business</h3><p>Products, channels and order volume, in a two-minute form.</p></li>
              <li><h3>Get a custom plan</h3><p>A fulfillment specialist sends a plan with pricing built for your SKUs.</p></li>
              <li><h3>Start shipping</h3><p>Send in inventory, connect your channels, and we take it from there.</p></li>
            </ol>
            {c.faqs?.length ? (
              <div className="faq-grid">
                <div className="sticky">
                  <span className="kicker">FAQ</span>
                  <h2 id="faq-title">{c.faqTitle ?? <>{c.name} <span className="accent">questions</span></>}</h2>
                  <p>Still have one? Our team will answer it on a call.</p>
                  <a className="btn btn-outline" href="tel:+18888150306">Call 1-888-815-0306</a>
                </div>
                <div className="faq">
                  {c.faqs.map((f) => <details key={f.q}><summary>{f.q}<i aria-hidden="true"></i></summary><p>{f.a}</p></details>)}
                </div>
              </div>
            ) : null}
          </div>
        </section>

        {/* RELATED SERVICES */}
        {c.related?.length ? (
          <section className="paths svc-related" aria-labelledby="rel-title">
            <div className="wrap">
              <div className="sec-head">
                <div><span className="kicker">Related services</span><h2 id="rel-title">{c.relatedTitle ?? <>Pair it with <span className="accent">the rest of the floor</span></>}</h2></div>
                <p>Every service runs on the same inventory and the same OneChannelAdmin dashboard.</p>
              </div>
              <div className="path-grid">
                {c.related.map((r) => (
                  <article className="path" key={r.href}>
                    <div className="path-ph"><img {...imgSize(r.image)} src={r.image} alt="" loading="lazy" /></div>
                    <div className="path-body">
                      <h3>{r.name}</h3>
                      <p>{r.copy}</p>
                      <div className="path-act"><a className="link" href={r.href}>See {r.name}</a></div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* QUOTE */}
        <section className="quote" id="quote" aria-labelledby="quote-title">
          <div className="wrap quote-grid">
            <div>
              <span className="kicker">Free quote</span>
              <h2 id="quote-title">{c.closing?.title ?? <>Get your custom <span className="accent">{c.name.toLowerCase()} quote</span></>}</h2>
              <p>{c.closing?.copy ?? "Tell us about your products and channels. We'll send a plan and pricing that fit your volume."}</p>
              {c.closing?.link ? <a className="btn btn-primary svc-closing-btn" href={c.closing.link.href}>{c.closing.link.label}</a> : null}
              <ul className="qpoints">
                <li>Free and no obligation</li>
                <li>Priced around your SKUs, prep and order volume</li>
                <li>FBA prep, FBM, D2C, B2B and returns in one quote</li>
              </ul>
              <div className="qcontact">
                <span>Prefer to talk now?</span>
                <a className="link" href="tel:+18888150306" style={{ justifySelf: "start" }}>+1-888-815-0306</a>
                <a className="link" href="mailto:marketing@onefulfillcenter.com" style={{ justifySelf: "start" }}>marketing@onefulfillcenter.com</a>
              </div>
            </div>
            <QuoteForm />
          </div>
        </section>
      </main>
      <SiteFooter />
      <div className="mobile-cta" aria-hidden="true">
        <a className="btn btn-outline" href="tel:+18888150306" tabIndex={-1}>Call Us</a>
        <a className="btn btn-primary" href="#quote" data-service={sv} tabIndex={-1}>Free Quote</a>
      </div>
    </div>
  );
}

/** Extra section in the home page style. */
function Block({ b, sv }: { b: OfcBlock; sv?: string }) {
  const head = (intro?: string) => (
    <div className="sec-head">
      <div><span className="kicker">{b.kicker}</span><h2>{b.title}</h2></div>
      {intro ? <p>{intro}</p> : null}
    </div>
  );
  if (b.type === "cards") {
    return (
      <section className="svc-block" id={b.id}>
        <div className="wrap">
          {head(b.intro)}
          <div className="svc-card-grid">
            {b.items.map((it) => (
              <article className="svc-card" key={it.title}>
                <span className="svc-card-ic" aria-hidden="true" />
                <h3>{it.title}</h3>
                {it.copy ? <p>{it.copy}</p> : null}
              </article>
            ))}
          </div>
          {b.groups?.length ? (
            <div className="svc-groups">
              {b.groupsLabel ? <span className="kicker">{b.groupsLabel}</span> : null}
              <div className="svc-groups-grid">
                {b.groups.map((g) => <div key={g.title}><h3>{g.title}</h3><p>{g.items.join(" · ")}</p></div>)}
              </div>
            </div>
          ) : null}
          {b.chips?.length ? <ul className="svc-chips svc-chips-lg">{b.chips.map((t) => <li key={t}>{t}</li>)}</ul> : null}
        </div>
      </section>
    );
  }
  if (b.type === "why") {
    return (
      <section className="svc-block" id={b.id}>
        <div className="wrap">
          {head()}
          <div className="svc-why">
            <ul className="pr-list svc-why-list">
              {b.items.map((p) => <li key={p.title}><b>{p.title}</b><span>{p.copy}</span></li>)}
            </ul>
            <div className="compare">
              <table>
                <thead><tr><th scope="col">{b.table.head[0]}</th><th scope="col" className="us">{b.table.head[1]}</th><th scope="col">{b.table.head[2]}</th></tr></thead>
                <tbody>
                  {b.table.rows.map((r) => <tr key={r[0]}><th scope="row">{r[0]}</th><td className="us yes">{r[1]}</td><td className="no">{r[2]}</td></tr>)}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="svc-block" id={b.id}>
      <div className="wrap">
        {head()}
        <ol className="next svc-steps">
          {b.items.map((p) => <li key={p.title}><h3>{p.title}</h3><p>{p.copy}</p></li>)}
        </ol>
        <div className="center-cta"><a className="btn btn-primary" href="#quote" data-service={sv}>Get a Free Quote</a></div>
      </div>
    </section>
  );
}
