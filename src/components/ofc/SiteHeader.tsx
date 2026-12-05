"use client";

import { useEffect, useRef, useState } from "react";
import "@/styles/ofc-site.css";

/** Site header from the One Fulfillment Center design reference: services dropdown, section links, call + quote CTAs,
 *  mobile menu. Section links point at the home page ("/#amazon"), so they work from every page.
 *  `overlay` (home page): the fixed header floats over the hero. Elsewhere a spacer keeps content below it. */
export default function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [height, setHeight] = useState(77);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    // the header is position:fixed (as in the design); publish its height for sticky sub-navs and the spacer on inner pages
    const el = headerRef.current; if (!el) return;
    const ro = new ResizeObserver(() => { const h = Math.round(el.getBoundingClientRect().height); setHeight(h); document.documentElement.style.setProperty("--ofc-site-header-height", `${h}px`); });
    ro.observe(el); return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && open) { setOpen(false); burgerRef.current?.focus(); } };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);
  return (
    <div className="ofc ofc-c">
      <a className="skip" href="#main">Skip to content</a>
      <header className={`site-header${scrolled || !overlay ? " scrolled" : ""}`} id="top" ref={headerRef}>
        <div className="wrap nav">
          <a href="/" className="logo" aria-label="One Fulfillment Center home">
            <img src="/assets/img/logo/onefulfillcenter-logo-white-text.svg" alt="One Fulfillment Center" width="160" height="34" />
          </a>
          <nav aria-label="Main">
            <ul className="menu">
              <li className="has-drop">
                <button aria-haspopup="true">Services <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 9l6 6 6-6" /></svg></button>
                <div className="drop">
                  <a href="/amazon-fba-prep/"><b>Amazon FBA Prep <em className="new">2026</em></b><span>FNSKU labels, polybags, cartons to FBA</span></a>
                  <a href="/amazon-fbm-fulfillment/"><b>Amazon FBM</b><span>Your Amazon orders shipped from our floor</span></a>
                  <a href="/ecommerce-fulfillment/"><b>Ecommerce Fulfillment</b><span>D2C orders from every storefront</span></a>
                  <a href="/b2b-fulfillment/"><b>B2B Fulfillment</b><span>Wholesale, dealer and pallet orders</span></a>
                  <a href="/warehousing/"><b>Warehousing</b><span>Storage across our network</span></a>
                  <a href="/pick-and-pack/"><b>Pick &amp; Pack</b><span>Scan-verified, packed to spec</span></a>
                  <a href="/kitting/"><b>Kitting</b><span>Bundles, sets and inserts</span></a>
                  <a href="/returns-management/"><b>Returns Management</b><span>Inspect, grade and restock</span></a>
                  <a href="/cross-docking/"><b>Cross Docking</b><span>Inbound straight to outbound</span></a>
                  <a href="/subscription-fulfillment/"><b>Subscription Fulfillment</b><span>Recurring boxes on schedule</span></a>
                  <a href="/shopify-fulfillment/"><b>Shopify Fulfillment</b><span>Orders synced from your store</span></a>
                  <a href="/walmart-fulfillment/"><b>Walmart Fulfillment</b><span>Walmart Marketplace orders</span></a>
                  <a href="/multichannel-fulfillment/"><b>Multichannel Fulfillment</b><span>Every channel, one inventory</span></a>
                  <a href="/industries/"><b>Industries</b><span>Apparel, beauty, auto parts and more</span></a>
                </div>
              </li>
              <li><a href="/#amazon">Amazon</a></li>
              <li><a href="/#software">AI Software</a></li>
              <li><a href="/#how-it-works">How It Works</a></li>
              <li><a href="/#compare">Why Us</a></li>
              <li><a href="/#faq">FAQ</a></li>
            </ul>
          </nav>
          <div className="nav-cta">
            <a className="btn btn-outline" href="tel:+18888150306">Call 1-888-815-0306</a>
            <a className="btn btn-primary" href="/#quote">Get a Free Quote</a>
          </div>
          <button className="burger" ref={burgerRef} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
        </div>
        <div className={`mobile-menu${open ? " open" : ""}`} id="mobile-menu" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }}>
          <ul>
            <li><details><summary>Services <span aria-hidden="true">+</span></summary>
              <a href="/amazon-fba-prep/">Amazon FBA Prep</a>
              <a href="/amazon-fbm-fulfillment/">Amazon FBM</a>
              <a href="/ecommerce-fulfillment/">Ecommerce Fulfillment</a>
              <a href="/b2b-fulfillment/">B2B Fulfillment</a>
              <a href="/warehousing/">Warehousing</a>
              <a href="/pick-and-pack/">Pick &amp; Pack</a>
              <a href="/kitting/">Kitting</a>
              <a href="/returns-management/">Returns Management</a>
              <a href="/cross-docking/">Cross Docking</a>
              <a href="/subscription-fulfillment/">Subscription Fulfillment</a>
              <a href="/shopify-fulfillment/">Shopify Fulfillment</a>
              <a href="/walmart-fulfillment/">Walmart Fulfillment</a>
              <a href="/multichannel-fulfillment/">Multichannel Fulfillment</a>
              <a href="/industries/">Industries</a>
            </details></li>
            <li><a href="/#amazon">Amazon FBA &amp; FBM</a></li>
            <li><a href="/#software">AI Software</a></li>
            <li><a href="/#how-it-works">How It Works</a></li>
            <li><a href="/#compare">Why Us</a></li>
            <li><a href="/#faq">FAQ</a></li>
          </ul>
          <a className="btn btn-primary" href="/#quote">Get a Free Quote</a>
          <a className="btn btn-outline" href="tel:+18888150306">Call 1-888-815-0306</a>
        </div>
      </header>
      {!overlay && <div aria-hidden="true" style={{ height }} />}
    </div>
  );
}
