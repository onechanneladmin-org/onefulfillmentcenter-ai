"use client";

import { useEffect, type RefObject } from "react";
import { OFC_ICONS as ICON } from "./icons";
import { QUOTE_SERVICES_EVENT } from "./QuoteForms";

/**
 * Animations and small behaviours of the home page, ported from the design reference's script:
 * hero stage (orbiting channels, order-flow card, pause button), word-highlight statement, pinned "How it works"
 * steps, OneChannelAdmin demos (order timeline, channel stock sync), quote-link service preselect, sticky mobile CTA,
 * and image fallbacks. Every listener, timer and observer is removed on unmount.
 */
export function useHomeEffects(rootRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector(s) as T | null;
    const $$ = <T extends Element = HTMLElement>(s: string) => Array.from(root.querySelectorAll(s)) as T[];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: (() => void)[] = [];
    const on = (t: EventTarget, ev: string, fn: EventListener, o?: AddEventListenerOptions) => { t.addEventListener(ev, fn, o); cleanups.push(() => t.removeEventListener(ev, fn, o)); };
    const every = (fn: () => void, ms: number) => { const id = window.setInterval(fn, ms); cleanups.push(() => clearInterval(id)); };
    const later = (fn: () => void, ms: number) => { const id = window.setTimeout(fn, ms); cleanups.push(() => clearTimeout(id)); };
    const observe = (el: Element | null, cb: IntersectionObserverCallback, opt?: IntersectionObserverInit) => { if (!el) return; const io = new IntersectionObserver(cb, opt); io.observe(el); cleanups.push(() => io.disconnect()); };
    const track = (event: string, data?: Record<string, unknown>) => { const w = window as Window & { dataLayer?: Record<string, unknown>[] }; (w.dataLayer = w.dataLayer || []).push({ event, ...data }); };

    // images that can't load fall back to a branded panel
    $$<HTMLImageElement>("img").forEach((im) => {
      const f = () => { const box = im.closest(".feat-ph,.tile,.amz-photo,.reel figure,.ch-media,.mob-img,.ind"); if (box) box.classList.add("noimg"); im.style.visibility = "hidden"; };
      if (im.complete && im.naturalWidth === 0 && im.src) f(); else on(im, "error", f);
    });

    // ===== hero stage =====
    const hero = $(".hero"), stage = $(".stage"), mtg = $<HTMLButtonElement>(".motion-toggle");
    let heroOn = true, heroPaused = reduce;
    const setPause = (p: boolean) => {
      heroPaused = p; hero?.classList.toggle("paused", p);
      if (mtg) {
        mtg.setAttribute("aria-pressed", String(p)); mtg.setAttribute("aria-label", p ? "Play hero animation" : "Pause hero animation");
        mtg.innerHTML = p ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5v14l12-7z"/></svg>'
          : '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
      }
      const svg = $<SVGSVGElement>(".mesh2"); if (svg?.pauseAnimations) { if (p) svg.pauseAnimations(); else svg.unpauseAnimations(); }
    };
    if (mtg) on(mtg, "click", () => setPause(!heroPaused));
    if (reduce) setPause(true);
    observe(hero, ([e]) => { heroOn = e.isIntersecting; });

    // orbit: marketplaces travel along a visible track around the team member
    const orbs = $$(".orb"), orbTrack = $(".track"), person = $(".stage-person");
    let acc = 0, last = performance.now(), raf = 0; const REV = 60000;
    const orbit = (now: number) => {
      const dt = Math.min(now - last, 100); last = now; if (heroOn && !heroPaused) acc += dt;
      if (stage && person && orbTrack) {
        const w = stage.clientWidth, h = stage.clientHeight, pr = person.getBoundingClientRect(), sr = stage.getBoundingClientRect();
        const pw = pr.width || w * 0.5, ph = pr.height || h * 0.7;
        const cx = pr.left - sr.left + pw * 0.46, cy = pr.top - sr.top + ph * 0.62, rx = Math.min(pw * 0.62, w * 0.46), ry = ph * 0.12;
        orbTrack.style.cssText = `left:${cx - rx}px;top:${cy - ry}px;width:${rx * 2}px;height:${ry * 2}px`;
        orbs.forEach((o, i) => {
          const a = (acc / REV) * Math.PI * 2 + i * ((Math.PI * 2) / orbs.length);
          const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, depth = (Math.sin(a) + 1) / 2;
          o.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(0.9 + depth * 0.12).toFixed(3)})`;
          o.style.zIndex = depth > 0.5 ? "3" : "1"; o.classList.add("ready");
        });
      }
      raf = requestAnimationFrame(orbit);
    };
    raf = requestAnimationFrame(orbit); cleanups.push(() => cancelAnimationFrame(raf));

    // order flow card: Received > Picked > Packed > Shipped, cycling through channels
    const flows = [["amazon", "Amazon order", "#A-10482", "UPS"], ["shopify", "Shopify order", "#S-2291", "USPS"], ["walmart", "Walmart order", "#W-7730", "FedEx"],
      ["tiktok", "TikTok Shop order", "#T-5108", "UPS"], ["ebay", "eBay order", "#E-3364", "USPS"], ["etsy", "Etsy order", "#E-8817", "USPS"]];
    const fl = $("#flow-logo"), fch = $("#flow-ch"), fid = $("#flow-id"), fbar = $("#flow-bar"), fsteps = $$(".flow-steps li");
    let fi = 0, fs = 0;
    const setFlow = () => {
      const [k, name, id] = flows[fi];
      if (fl) { fl.classList.add("swap"); later(() => { fl.innerHTML = ICON[k] || ""; fl.classList.remove("swap"); }, 200); }
      if (fch) fch.textContent = name; if (fid) fid.textContent = id;
    };
    const stepFlow = () => {
      if (!heroOn || heroPaused) return;
      fs++; if (fs > 4) { fs = 0; fi = (fi + 1) % flows.length; setFlow(); }
      fsteps.forEach((li, i) => li.classList.toggle("on", i < fs)); if (fbar) fbar.style.width = (fs / 4) * 100 + "%";
      if (fsteps[3]) fsteps[3].textContent = fs === 4 ? "Shipped · " + flows[fi][3] : "Shipped";
    };
    if (fsteps.length) { setFlow(); fs = 0; every(stepFlow, 1200); }
    if (reduce) { fs = 4; fsteps.forEach((li) => li.classList.add("on")); if (fbar) fbar.style.width = "100%"; }

    // moment 1: word highlight tied to the statement section
    const st = $("#statement"), sec = $(".statement");
    if (st && !st.dataset.split) {
      st.dataset.split = "1";
      st.innerHTML = (st.textContent || "").split(/(\*[^*]+\*)/).map((part) => {
        const hl = part.startsWith("*");
        return part.replace(/\*/g, "").split(/\s+/).filter(Boolean).map((w) => `<span class="w${hl ? " hl" : ""}">${w}</span>`).join(" ");
      }).join(" ");
    }
    const words = $$("#statement .w");
    const paint = () => {
      if (!sec) return;
      if (reduce || window.innerWidth <= 900) { words.forEach((w) => w.classList.add("on")); return; }
      const r = sec.getBoundingClientRect(), p = Math.min(1, Math.max(0, (-r.top + window.innerHeight * 0.15) / (r.height - window.innerHeight * 0.9)));
      const n = Math.round(p * words.length); words.forEach((w, i) => w.classList.toggle("on", i < n));
    };
    paint(); on(window, "scroll", paint, { passive: true }); on(window, "resize", paint);

    // moment 2: pinned chapters, image follows the active step
    const imgs = $$(".ch-media img"), num = $(".ch-media .num"), steps = $$(".ch-step");
    if (steps.length) {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        const i = Number((e.target as HTMLElement).dataset.i);
        steps.forEach((s) => s.classList.toggle("on", s === e.target)); imgs.forEach((im, k) => im.classList.toggle("on", k === i));
        if (num) num.textContent = "0" + (i + 1);
      }), { rootMargin: "-45% 0px -45% 0px" });
      steps.forEach((s) => io.observe(s)); cleanups.push(() => io.disconnect());
    }

    // CTA tracking + service preselect on the quote form
    $$<HTMLAnchorElement>('a[href="#quote"],a[href="/#quote"]').forEach((a) => on(a, "click", () => {
      track("cta_click", { cta_text: (a.textContent || "").trim() });
      const sv = a.dataset.service; if (sv) window.dispatchEvent(new CustomEvent(QUOTE_SERVICES_EVENT, { detail: sv.split(",").map((v) => v.trim()) }));
    }));
    $$<HTMLAnchorElement>('a[href^="tel:"]').forEach((a) => on(a, "click", () => track("phone_click")));

    // sticky mobile CTA: after the hero, hidden over the quote form
    const mc = $(".mobile-cta"); let past = false, atQ = false;
    const upd = () => mc?.classList.toggle("show", past && !atQ);
    observe(hero, ([e]) => { past = !e.isIntersecting; upd(); });
    observe($("#quote"), ([e]) => { atQ = e.isIntersecting; upd(); });

    // ===== software section: order timeline, channel sync (sample data) =====
    const soft = $(".soft2");
    if (soft) {
      let vis = false;
      $$(".soft2 [data-icon]").forEach((el) => { el.innerHTML = ICON[el.dataset.icon || ""] || ""; });
      observe(soft, ([e]) => { vis = e.isIntersecting; if (vis) soft.classList.add("seen"); }, { threshold: 0.15 });
      const tl = $$("#tl li"), chip = $("#ord-chip"); let ti = 0;
      const paintTl = () => {
        tl.forEach((li, i) => { li.classList.toggle("on", i < ti); li.classList.toggle("cur", i === ti - 1); });
        const done = ti >= tl.length; if (chip) { chip.textContent = done ? "Shipped" : "Processing"; chip.classList.toggle("done", done); }
      };
      if (reduce) { ti = tl.length; paintTl(); } else every(() => { if (!vis) return; ti = ti >= tl.length + 2 ? 0 : ti + 1; paintTl(); }, 1300);

      const chans = [["amazon", "Amazon"], ["walmart", "Walmart"], ["ebay", "eBay"], ["shopify", "Shopify"], ["shopifyplus", "Shopify Plus"], ["etsy", "Etsy"], ["wayfair", "Wayfair"]];
      const lg = (k: string) => (ICON[k] ? `<span class="lg">${ICON[k]}</span>` : `<span class="lg" style="font-weight:800;font-size:.72rem;color:#121826">${k[0].toUpperCase()}</span>`);
      const rows = $<HTMLTableSectionElement>("#s2-rows"), big = $("#s2-stock"), log = $("#s2-log");
      let stock = 1240, n = 0;
      if (rows && big && log) {
        rows.innerHTML = chans.map(([k, nm]) => `<tr><td>${lg(k)}${nm}</td><td>${stock.toLocaleString()}</td><td><span class="st-ok">Synced</span></td></tr>`).join("");
        log.innerHTML = "";
        const t = () => new Date().toTimeString().slice(0, 8);
        const addLog = (h: string) => { const d = document.createElement("div"); d.innerHTML = h; log.appendChild(d); while (log.children.length > 5) log.firstElementChild?.remove(); };
        addLog(`${t()}  <span class="g">ok</span>    all channels at 1,240`);
        const sale = () => {
          const [, nm] = chans[n % chans.length], q = [1, 2, 1, 3][n % 4]; n++; stock -= q;
          big.textContent = stock.toLocaleString(); big.classList.add("tick"); later(() => big.classList.remove("tick"), 600);
          addLog(`${t()}  <span class="k">sale</span>  ${nm} −${q}`);
          later(() => addLog(`${t()}  push  ${chans.length} channels → ${stock.toLocaleString()}`), 400);
          Array.from(rows.rows).forEach((tr, i) => {
            tr.cells[2].innerHTML = '<span class="st-up">Updating</span>'; tr.classList.add("flash");
            later(() => {
              tr.cells[1].textContent = stock.toLocaleString(); tr.cells[2].innerHTML = '<span class="st-ok">Synced</span>'; tr.classList.remove("flash");
              if (i === chans.length - 1) addLog(`${t()}  <span class="g">ok</span>    ${chans.length}/${chans.length} in sync`);
            }, 500 + i * 120);
          });
        };
        if (!reduce) every(() => { if (vis) sale(); }, 3600);
      }
    }

    return () => cleanups.forEach((c) => c());
  }, [rootRef]);
}
