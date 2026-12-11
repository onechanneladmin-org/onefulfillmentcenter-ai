"use client";

import { useEffect, useRef } from "react";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import { HeroQuoteForm, QuoteForm } from "./QuoteForms";
import { useHomeEffects } from "./useHomeEffects";
import HeroStage from "./sections/HeroStage";
import TrustMarquee from "./sections/TrustMarquee";
import SoftwareSection from "./sections/SoftwareSection";
import CompareSection from "./sections/CompareSection";
import IndustriesSection from "./sections/IndustriesSection";
import "@/styles/ofc-site.css";

/** Home page built from the One Fulfillment Center design reference (onefulfillcenter-website.html). */
export default function OfcHome() {
  const root = useRef<HTMLDivElement>(null);
  useHomeEffects(root);
  useEffect(() => {
    // the reference sets these on <html>: smooth anchor scrolling that clears the sticky header
    const el = document.documentElement;
    const prev = [el.style.scrollBehavior, el.style.scrollPaddingTop];
    el.style.scrollBehavior = "smooth"; el.style.scrollPaddingTop = "80px";
    return () => { el.style.scrollBehavior = prev[0]; el.style.scrollPaddingTop = prev[1]; };
  }, []);
  return (
    <div className="ofc ofc-root" ref={root}>
      <SiteHeader overlay />
      <main id="main">
        {/* HERO */}
        <section className="hero" aria-labelledby="hero-title">
          <div className="wrap hero-grid">
            <div className="hero-copy" data-enter="">
              <span className="hero-badge"><span className="hb-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 8l-9-5-9 5 9 5 9-5z" /><path d="M3 8v8l9 5 9-5V8" /><path d="M12 13v8" /></svg></span>Next Generation Fulfillment Center</span>
              <h1 id="hero-title">The 3PL fulfillment center for brands, retailers and <span className="accent">Amazon sellers</span></h1>
              <p className="lead">B2B, B2C and Amazon orders from one inventory, shipped from nationwide warehouses run on our own AI software. <span style={{ whiteSpace: "nowrap" }}>1–2 day</span> ground delivery to 99% of US customers.</p>
              <HeroQuoteForm />
              <div className="hero-fine"><span>Free custom quote</span><span>No obligation</span></div>
            </div>
          </div>

          {/* The stage: the team photo with the warehouse mesh, orbiting channels, order flow and service reel */}
          <HeroStage />
          <button className="motion-toggle" type="button" aria-pressed="false" aria-label="Pause hero animation"><svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg></button>
        </section>

        {/* CHANNEL LOGOS */}
        <TrustMarquee />

        {/* PATH CHOOSER (segment visitors) */}
        <section className="paths" id="paths" aria-labelledby="paths-title">
          <div className="wrap">
            <div className="sec-head">
              <div><span className="kicker">Start here</span><h2 id="paths-title">How do you sell?</h2></div>
              <p>Pick the one that sounds like you. Most of our clients do more than one.</p>
            </div>
            <div className="path-grid">
              <article className="path">
                <div className="path-ph"><img width={1536} height={1024} src="/assets/img/services/svc-fba-hero.jpg" alt="Associate labeling products for Amazon FBA" loading="lazy" /></div>
                <div className="path-body">
                  <h3>I sell on Amazon</h3>
                  <p>FBA prep and labeling since Amazon stopped doing it, FBM orders shipped from our floor, or both.</p>
                  <div className="path-act"><a className="link" href="#amazon">See FBA &amp; FBM</a><a className="btn btn-primary" href="#quote" data-service="Amazon FBA Prep,Amazon FBM">Get an Amazon quote</a></div>
                </div>
              </article>
              <article className="path">
                <div className="path-ph"><img width={1536} height={1024} src="/assets/img/services/svc-ecommerce-hero.jpg" alt="Warehouse associate scanning a D2C order" loading="lazy" /></div>
                <div className="path-body">
                  <h3>I run a D2C brand</h3>
                  <p>Shopify, Walmart, TikTok Shop and more, picked and packed in your branded boxes and shipped in 1–2 days.</p>
                  <div className="path-act"><a className="link" href="#features">See D2C features</a><a className="btn btn-primary" href="#quote" data-service="Ecommerce (D2C)">Get a D2C quote</a></div>
                </div>
              </article>
              <article className="path">
                <div className="path-ph"><img width={1536} height={1024} src="/assets/img/services/svc-b2b-hero.jpg" alt="Packing a wholesale carton" loading="lazy" /></div>
                <div className="path-body">
                  <h3>I sell wholesale (B2B)</h3>
                  <p>Case and pallet orders to retailers, dealers and distributors, by parcel, LTL or FTL.</p>
                  <div className="path-act"><a className="link" href="/b2b-fulfillment/">See B2B fulfillment</a><a className="btn btn-primary" href="#quote" data-service="B2B / Wholesale">Get a B2B quote</a></div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* AMAZON FBA PREP & FBM */}
        <section className="amazon" id="amazon" aria-labelledby="amz-title">
          <div className="wrap">
            <div className="sec-head">
              <div><span className="kicker">Amazon sellers</span><h2 id="amz-title">Amazon <span className="accent">FBA Prep &amp; FBM</span></h2></div>
              <p>Send inventory into FBA ready to check in, ship your merchant-fulfilled orders on time, or run both from the same stock.</p>
            </div>
            <div className="alert" role="note">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 9v4m0 4h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" /></svg>
              <p><b>Amazon stopped prepping and labeling FBA inventory in the US on January 1, 2026.</b> Every new FBA shipment now has to arrive fully prepped and labeled, and units that arrive without proper prep aren't eligible for reimbursement if they're damaged or lost. We do that prep for you. <a className="link" href="https://developer-docs.amazon.com/sp-api/changelog/us-fba-prep-and-labeling-services-to-end-january-1-2026" target="_blank" rel="noopener">Amazon's notice</a></p>
            </div>
            <div className="amz-grid">
              <article className="amz-card">
                <div className="amz-photo"><img width={1024} height={1536} src="/assets/img/services/svc-fba-process.jpg" alt="Sealing an FBA inbound carton" loading="lazy" /><span className="badge">FBA Prep</span></div>
                <div className="amz-body">
                  <h3>Amazon-ready before it leaves our dock</h3>
                  <p>We receive your goods, inspect them, prep every unit to Amazon's packaging rules, build the cartons and ship them to the fulfillment centers Amazon assigns.</p>
                  <ul className="checks">
                    <li>FNSKU labeling</li><li>Barcode checks</li>
                    <li>Polybags + suffocation warnings</li><li>Bubble wrap for fragile items</li>
                    <li>Bundles &amp; "Sold as set" labels</li><li>Expiration date labels</li>
                    <li>Carton building &amp; box labels</li><li>Inspection before prep</li>
                  </ul>
                  <a className="btn btn-primary" href="#quote" data-service="Amazon FBA Prep">Get an FBA Prep Quote</a>
                </div>
              </article>
              <article className="amz-card">
                <div className="amz-photo"><img width={1536} height={1024} src="/assets/img/services/svc-pickpack-hero.jpg" alt="Packing an Amazon order into a mailer" loading="lazy" /><span className="badge">FBM</span></div>
                <div className="amz-body">
                  <h3>Your Amazon orders, shipped from our floor</h3>
                  <p>With Fulfilled by Merchant, the orders on your Amazon listings drop straight into our queue. We pick, pack and ship them, and tracking flows back to Amazon automatically.</p>
                  <ul className="checks">
                    <li>Amazon order sync</li><li>Automatic tracking upload</li>
                    <li>Same-day picking by cut-off</li><li>Carrier rate shopping</li>
                    <li>Branded packaging &amp; inserts</li><li>Oversized &amp; bulky items</li>
                    <li>Returns processing</li><li>Backup for FBA stock-outs</li>
                  </ul>
                  <a className="btn btn-primary" href="#quote" data-service="Amazon FBM">Get an FBM Quote</a>
                </div>
              </article>
            </div>
            <div className="hybrid">
              <div>
                <h3>Run FBA and FBM from one stock</h3>
                <p>Keep your inventory with us. We send FBA replenishment when Amazon needs stock, fulfill FBM and other channel orders from the same shelves, and keep every count in sync in OneChannelAdmin.</p>
              </div>
              <svg className="diagram" viewBox="0 0 560 230" role="img" aria-label="Diagram: one inventory at One Fulfillment Center feeds Amazon FBA, Amazon FBM orders, and Shopify, Walmart and wholesale orders">
                <path d="M200 115 C 270 115 270 40 340 40" /><path d="M200 115 H 340" /><path d="M200 115 C 270 115 270 190 340 190" />
                <path className="flow" d="M200 115 C 270 115 270 40 340 40" /><path className="flow" d="M200 115 H 340" style={{ animationDelay: "-1s" }} /><path className="flow" d="M200 115 C 270 115 270 190 340 190" style={{ animationDelay: "-2s" }} />
                <g className="hub"><rect x="10" y="78" width="190" height="74" rx="14" /><text x="28" y="110">Your inventory</text><text className="sub" x="28" y="132">One Fulfillment Center</text></g>
                <g className="node"><rect x="340" y="12" width="210" height="56" rx="12" /><text x="358" y="38">Amazon FBA</text><text className="sub" x="358" y="56">Prepped cartons to Amazon</text></g>
                <g className="node"><rect x="340" y="87" width="210" height="56" rx="12" /><text x="358" y="113">Amazon FBM</text><text className="sub" x="358" y="131">Shipped direct to buyers</text></g>
                <g className="node"><rect x="340" y="162" width="210" height="56" rx="12" /><text x="358" y="188">Shopify, Walmart, B2B</text><text className="sub" x="358" y="206">Every other channel</text></g>
              </svg>
            </div>
          </div>
        </section>

        {/* FEATURE RAIL */}
        <section className="features" id="features" aria-labelledby="feat-title">
          <div className="wrap">
            <div className="sec-head">
              <div><span className="kicker">Main features</span><h2 id="feat-title">Fulfillment services, <span className="accent">from receiving to returns</span></h2></div>
              <p>All twelve run on the same stock count and show up in the same OneChannelAdmin dashboard.</p>
            </div>
          </div>
          <div className="wrap">
            <ul className="feat-grid"><li className="feat"><div className="feat-ph"><img width={1536} height={1024} src="/assets/img/services/svc-warehousing-hero.jpg" alt="" loading="lazy" /><span className="shine"></span></div><div className="feat-body"><div className="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="5" cy="6" r="2" /><circle cx="19" cy="6" r="2" /><circle cx="12" cy="18" r="2" /><path d="M7 6h10M6 8l5 8M18 8l-5 8" /></svg></div><h3>Multi-warehouse network</h3><p>Stock spread across our hubs so orders ship from the one closest to the buyer.</p></div></li><li className="feat"><div className="feat-ph"><img width={1536} height={1024} src="/assets/img/services/svc-ecommerce-hero.jpg" alt="" loading="lazy" /><span className="shine"></span></div><div className="feat-body"><div className="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="5" rx="1.5" /><rect x="3" y="11" width="18" height="5" rx="1.5" /><path d="M7 20h10" /></svg></div><h3>Multichannel order processing</h3><p>Amazon, Shopify, Walmart, eBay, TikTok Shop and wholesale orders land in one queue.</p></div></li><li className="feat"><div className="feat-ph"><img width={1536} height={1024} src="/assets/img/services/svc-fba-hero.jpg" alt="" loading="lazy" /><span className="shine"></span></div><div className="feat-body"><div className="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 8l-9-5-9 5 9 5 9-5z" /><path d="M3 8v8l9 5 9-5V8" /><path d="M12 13v8" /></svg></div><h3>Amazon FBA Prep<span className="tag">2026</span></h3><p>FNSKU labels, polybags, bubble wrap, bundles and cartons to Amazon's rules.</p></div></li><li className="feat"><div className="feat-ph"><img width={1536} height={1024} src="/assets/img/services/svc-pickpack-hero.jpg" alt="" loading="lazy" /><span className="shine"></span></div><div className="feat-body"><div className="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7h11v9H3z" /><path d="M14 10h4l3 3v3h-7" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></svg></div><h3>Amazon FBM</h3><p>Your Amazon orders picked, packed and shipped by us, with tracking synced back.</p></div></li><li className="feat"><div className="feat-ph"><img width={1024} height={1536} src="/assets/img/services/svc-warehousing-process.jpg" alt="" loading="lazy" /><span className="shine"></span></div><div className="feat-body"><div className="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19V9M10 19V5M16 19v-7M22 19H2" /></svg></div><h3>Real-time inventory</h3><p>Live counts by SKU and warehouse in OneChannelAdmin.</p></div></li><li className="feat"><div className="feat-ph"><img width={1024} height={1536} src="/assets/img/services/svc-pickpack-process.jpg" alt="" loading="lazy" /><span className="shine"></span></div><div className="feat-body"><div className="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7l8-4 8 4-8 4-8-4z" /><path d="M9 12l3 1.5 7-3.5" /><path d="M4 7v10l8 4 8-4V7" /></svg></div><h3>Pick & pack</h3><p>Scan-verified picking and packing on every order.</p></div></li><li className="feat"><div className="feat-ph"><img width={1536} height={1024} src="/assets/img/services/svc-kitting-hero.jpg" alt="" loading="lazy" /><span className="shine"></span></div><div className="feat-body"><div className="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="8" rx="1.5" /><rect x="3" y="13" width="8" height="8" rx="1.5" /><path d="M17 14v6M14 17h6" /></svg></div><h3>Kitting & bundles</h3><p>Multi-packs, gift sets and inserts assembled to spec.</p></div></li><li className="feat"><div className="feat-ph"><img width={1536} height={1024} src="/assets/img/services/svc-b2b-hero.jpg" alt="" loading="lazy" /><span className="shine"></span></div><div className="feat-body"><div className="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18M5 21V10l7-5 7 5v11" /><path d="M9 21v-6h6v6" /></svg></div><h3>B2B & wholesale</h3><p>Case and pallet orders, retail-compliant, by parcel, LTL or FTL.</p></div></li><li className="feat"><div className="feat-ph"><img width={1536} height={1024} src="/assets/img/services/svc-ecommerce-floor.jpg" alt="" loading="lazy" /><span className="shine"></span></div><div className="feat-body"><div className="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .9-3 2s1.3 1.7 3 2 3 .9 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6v2M12 16v2" /></svg></div><h3>Carrier rate shopping</h3><p>UPS, FedEx, USPS and DHL rates compared on every order.</p></div></li><li className="feat"><div className="feat-ph"><img width={1536} height={1024} src="/assets/img/services/svc-returns-hero.jpg" alt="" loading="lazy" /><span className="shine"></span></div><div className="feat-body"><div className="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></svg></div><h3>Returns & RMA</h3><p>Returns inspected, graded and put back into sellable stock.</p></div></li><li className="feat"><div className="feat-ph"><img width={1536} height={1024} src="/assets/img/services/svc-pickpack-floor.jpg" alt="" loading="lazy" /><span className="shine"></span></div><div className="feat-body"><div className="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 12v9H4v-9" /><rect x="2" y="7" width="20" height="5" rx="1" /><path d="M12 22V7M12 7c-2-4-6-4-6-1.5S10 7 12 7zM12 7c2-4 6-4 6-1.5S14 7 12 7z" /></svg></div><h3>Custom packaging</h3><p>Your branded boxes, inserts and gift wrap on every order.</p></div></li><li className="feat"><div className="feat-ph"><img width={1536} height={1024} src="/assets/img/services/svc-fba-floor.jpg" alt="" loading="lazy" /><span className="shine"></span></div><div className="feat-body"><div className="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg></div><h3>1–2 day ground delivery</h3><p>Ground delivery to 99% of US customers, with a 2 PM local cut-off.</p></div></li></ul>
          </div>
          <div className="wrap center-cta"><a className="btn btn-primary" href="#quote">Get a Free Quote</a><a className="btn btn-outline" href="tel:+18888150306">Call 1-888-815-0306</a></div>
        </section>

        {/* STATEMENT (moment 1: word highlight) */}
        <section className="statement" aria-label="Our approach">
          <div className="stick"><div className="wrap">
            <p id="statement">You sell on Amazon, your own store and to wholesale buyers. We keep it all in *one inventory,* ship each order *the way that channel needs,* and give you *one dashboard* to watch it.</p>
          </div></div>
        </section>

        {/* HOW IT WORKS (moment 2: pinned chapters) */}
        <section className="chapters" id="how-it-works" aria-labelledby="how-title">
          <div className="wrap">
            <div className="sec-head">
              <div><span className="kicker">How it works</span><h2 id="how-title">From your factory <span className="accent">to your customer</span></h2></div>
              <p>Four steps, and after onboarding you don't touch a box.</p>
            </div>
            <div className="grid">
              <div className="ch-media" aria-hidden="true">
                <img width={1536} height={1024} className="on" src="/assets/img/services/svc-b2b-floor.jpg" alt="" loading="lazy" />
                <img width={1536} height={1024} src="/assets/img/services/svc-fba-floor.jpg" alt="" loading="lazy" />
                <img width={1024} height={1536} src="/assets/img/services/svc-ecommerce-process.jpg" alt="" loading="lazy" />
                <img width={1536} height={1024} src="/assets/img/services/svc-ecommerce-floor.jpg" alt="" loading="lazy" />
                <span className="num">01</span>
              </div>
              <div className="ch-steps">
                <article className="ch-step on" data-i="0">
                  <div className="mob-img"><img width={1536} height={1024} src="/assets/img/services/svc-b2b-floor.jpg" alt="Cartons staged at the receiving dock" loading="lazy" /></div>
                  <span className="n">STEP 01</span><h3>Connect your channels</h3>
                  <p>Link Amazon, Shopify, Walmart, your ERP and more to OneChannelAdmin. We map your SKUs and set up your prep and packing rules.</p>
                  <ul><li>Amazon</li><li>Shopify</li><li>Walmart</li><li>NetSuite</li><li>QuickBooks</li></ul>
                </article>
                <article className="ch-step" data-i="1">
                  <div className="mob-img"><img width={1536} height={1024} src="/assets/img/services/svc-fba-floor.jpg" alt="Pallets of inventory in the warehouse" loading="lazy" /></div>
                  <span className="n">STEP 02</span><h3>Send us your inventory</h3>
                  <p>Ship containers, pallets or cartons from your factory. We count every unit against your expected SKU list and put it away in our warehouses.</p>
                  <ul><li>Receiving</li><li>Counting</li><li>Putaway</li><li>Storage</li></ul>
                </article>
                <article className="ch-step" data-i="2">
                  <div className="mob-img"><img width={1024} height={1536} src="/assets/img/services/svc-ecommerce-process.jpg" alt="Picking items into a tote" loading="lazy" /></div>
                  <span className="n">STEP 03</span><h3>We prep, pick &amp; pack</h3>
                  <p>Orders arrive automatically. We prep FBA inventory to Amazon's rules, and pick, scan and pack every D2C, FBM and wholesale order.</p>
                  <ul><li>FBA prep</li><li>Pick &amp; pack</li><li>Kitting</li><li>Custom packaging</li></ul>
                </article>
                <article className="ch-step" data-i="3">
                  <div className="mob-img"><img width={1536} height={1024} src="/assets/img/services/svc-ecommerce-floor.jpg" alt="Packed orders on the outbound conveyor" loading="lazy" /></div>
                  <span className="n">STEP 04</span><h3>It ships, and tracking syncs</h3>
                  <p>We compare carrier rates, ship by UPS, FedEx, USPS, DHL or freight, and send tracking back to every channel. Returns come back to us for restocking.</p>
                  <ul><li>Rate shopping</li><li>Tracking sync</li><li>Parcel · LTL · FTL</li><li>Returns</li></ul>
                </article>
              </div>
            </div>
            <div className="stats">
              <div className="stat"><b>1–2 <em>day</em></b><span>ground delivery</span></div>
              <div className="stat"><b>99<em>%</em></b><span>of US customers reached</span></div>
              <div className="stat"><b>2 <em>PM</em></b><span>local same-day order cut-off</span></div>
            </div>
          </div>
        </section>

        {/* SOFTWARE: OneChannelAdmin (editorial light band) */}
        <SoftwareSection />

        {/* COMPARE */}
        <CompareSection />

        {/* INDUSTRIES */}
        <IndustriesSection />

        {/* NEXT STEPS + FAQ */}
        <section className="software" id="faq" aria-labelledby="faq-title">
          <div className="wrap">
            <div className="pricing">
              <div className="pr-text">
                <span className="kicker">Pricing</span>
                <h2>You only pay for the work we do</h2>
                <p>No warehouse lease, no staff, no software license. Your quote is built from these line items, priced for your products and volume, and every charge ties back to warehouse activity you can see in your dashboard.</p>
                <a className="btn btn-primary" href="#quote">Get My Custom Pricing</a>
              </div>
              <ul className="pr-list">
                <li><b>Receiving</b><span>Counting and checking your inbound stock</span></li>
                <li><b>Storage</b><span>Shelf, bin or pallet space you use</span></li>
                <li><b>Pick &amp; pack</b><span>Per order and per item picked</span></li>
                <li><b>Packaging</b><span>Boxes, mailers and inserts</span></li>
                <li><b>Shipping</b><span>Carrier rates compared on every order</span></li>
                <li><b>FBA prep</b><span>Labeling, bagging and bundling per unit</span></li>
                <li><b>Kitting</b><span>Sets and multi-packs assembled</span></li>
                <li><b>Returns</b><span>Inspection, grading and restocking</span></li>
              </ul>
            </div>
            <ol className="next" aria-label="What happens after you request a quote">
              <li><h3>Tell us about your business</h3><p>Products, channels and order volume, in a two-minute form.</p></li>
              <li><h3>Get a custom plan</h3><p>A fulfillment specialist sends a plan with pricing built for your SKUs.</p></li>
              <li><h3>Start shipping</h3><p>Send in inventory, connect your channels, and we take it from there.</p></li>
            </ol>
            <div className="faq-grid">
              <div className="sticky">
                <span className="kicker">FAQ</span>
                <h2 id="faq-title">Common <span className="accent">questions</span></h2>
                <p>Still have one? Our team will answer it on a call.</p>
                <a className="btn btn-outline" href="tel:+18888150306">Call 1-888-815-0306</a>
              </div>
              <div className="faq">
        <details><summary>What does One Fulfillment Center do?<i aria-hidden="true"></i></summary><p>We store your inventory and handle the work around it: Amazon FBA prep, FBM order fulfillment, D2C ecommerce orders, B2B and wholesale shipments, kitting and returns. You don't need your own warehouse or staff.</p></details>
        <details><summary>What is a fulfillment center?<i aria-hidden="true"></i></summary><p>A fulfillment center is a warehouse where a third party logistics (3PL) provider stores products for online sellers and picks, packs and ships their orders. One Fulfillment Center runs fulfillment centers across a nationwide network, so your orders ship from close to your customers.</p></details>
        <details><summary>What is a 3PL?<i aria-hidden="true"></i></summary><p>A 3PL (third party logistics provider) handles warehousing, order fulfillment, shipping and returns for brands that would rather not run their own warehouse. As a 3PL, we also prep Amazon FBA inventory and ship B2B and wholesale orders.</p></details>
        <details><summary>Do you prep inventory for Amazon FBA?<i aria-hidden="true"></i></summary><p>Yes. Since January 1, 2026, Amazon no longer preps or labels FBA inventory in the US, so every shipment must arrive ready. We apply FNSKU labels, polybag with suffocation warnings, bubble wrap fragile items, bundle sets, add expiration labels, build cartons and ship them to the fulfillment centers Amazon assigns.</p></details>
        <details><summary>What is FBM, and can you handle it?<i aria-hidden="true"></i></summary><p>FBM (Fulfilled by Merchant) means you ship your Amazon orders yourself instead of storing them in Amazon's warehouses. We do that shipping for you: Amazon orders sync to our floor, we pick, pack and ship them, and tracking is sent back to Amazon automatically.</p></details>
        <details><summary>Can I use FBA and FBM at the same time?<i aria-hidden="true"></i></summary><p>Yes. Keep your stock with us. We send FBA replenishment shipments when Amazon needs inventory and fulfill FBM orders from the same shelves, which also covers you when FBA stock runs low.</p></details>
        <details><summary>What happens if units fail inspection?<i aria-hidden="true"></i></summary><p>Damaged, incomplete or non-compliant units are flagged before prep, and we let you know so they don't end up in an Amazon shipment.</p></details>
        <details><summary>Which sales channels and carriers do you work with?<i aria-hidden="true"></i></summary><p>Through OneChannelAdmin we connect to Amazon, Shopify, WooCommerce, BigCommerce, Magento, Walmart, eBay, TikTok Shop, Etsy, NetSuite, QuickBooks and Xero. We ship with UPS, FedEx, USPS and DHL, plus LTL and FTL freight.</p></details>
        <details><summary>How is pricing calculated?<i aria-hidden="true"></i></summary><p>Quotes are built around your business: SKU count, product size and weight, storage needs, monthly orders, prep work like labeling and bagging, and any kitting or returns. Fill in the form and we'll send a custom plan.</p></details>
              </div>
            </div>
          </div>
        </section>

        {/* QUOTE */}
        <section className="quote" id="quote" aria-labelledby="quote-title">
          <div className="wrap quote-grid">
            <div>
              <span className="kicker">Free quote</span>
              <h2 id="quote-title">Get your custom <span className="accent">fulfillment quote</span></h2>
              <p>Tell us about your products and channels. We'll send a plan and pricing that fit your volume, including FBA prep and FBM if you sell on Amazon.</p>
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
        <a className="btn btn-primary" href="#quote" tabIndex={-1}>Free Quote</a>
      </div>
    </div>
  );
}
