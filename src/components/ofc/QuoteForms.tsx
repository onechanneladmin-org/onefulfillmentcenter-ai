"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { submitLead } from "@/utils/submitLead";

/** Events that connect the hero email form and the "Get a quote" links to the quote form further down the page. */
export const QUOTE_EMAIL_EVENT = "ofc:quote-email";
export const QUOTE_SERVICES_EVENT = "ofc:quote-services";
const reduce = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const track = (event: string, data?: Record<string, unknown>) => {
  const w = window as Window & { dataLayer?: Record<string, unknown>[] };
  (w.dataLayer = w.dataLayer || []).push({ event, ...data });
};
const Arrow = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

/** Step 1 in the hero: capture the work email, then jump to the full quote form. */
export function HeroQuoteForm() {
  const [email, setEmail] = useState(""); const [bad, setBad] = useState(false);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem("email") as HTMLInputElement;
    if (!email || !input.checkValidity()) { setBad(true); input.focus(); return; }
    setBad(false);
    window.dispatchEvent(new CustomEvent(QUOTE_EMAIL_EVENT, { detail: email }));
    track("quote_start");
    document.getElementById("quote")?.scrollIntoView({ behavior: reduce() ? "auto" : "smooth" });
    setTimeout(() => (document.querySelector('#quote-form input[name="orders"]') as HTMLInputElement | null)?.focus({ preventScroll: true }), reduce() ? 0 : 700);
  };
  return (
    <form className="hero-form" id="mini-quote" noValidate onSubmit={onSubmit}>
      <label className="sr" htmlFor="mini-email">Work email</label>
      <input className="field" id="mini-email" name="email" type="email" placeholder="Your work email" autoComplete="email" required
        value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={bad || undefined} />
      <button className="btn btn-primary" type="submit">Get My Free Quote <Arrow /></button>
    </form>
  );
}

const ORDERS = [["Under 500", "Under 500"], ["500 – 2,000", "500 – 2,000"], ["2,000 – 10,000", "2,000 – 10,000"], ["10,000+", "10,000+"], ["Pre-launch / not sure", "Not sure yet"]];
const SERVICES = ["Amazon FBA Prep", "Amazon FBM", "Ecommerce (D2C)", "B2B / Wholesale", "Kitting", "Returns", "Storage only"];
type Fields = { name: string; company: string; email: string; phone: string; message: string };

/** Two-step quote form: business (volume + services), then contact details. Sent to the shared createContact endpoint. */
export function QuoteForm() {
  const [step, setStep] = useState<1 | 2>(1);
  const [orders, setOrders] = useState("");
  const [services, setServices] = useState<string[]>([]);
  const [f, setF] = useState<Fields>({ name: "", company: "", email: "", phone: "", message: "" });
  const [err, setErr] = useState<Partial<Record<keyof Fields | "orders" | "submit", string>>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ name: string; email: string } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const onEmail = (e: Event) => setF((x) => ({ ...x, email: String((e as CustomEvent).detail || "") }));
    const onServices = (e: Event) => setServices((x) => Array.from(new Set([...x, ...((e as CustomEvent).detail as string[])])));
    window.addEventListener(QUOTE_EMAIL_EVENT, onEmail); window.addEventListener(QUOTE_SERVICES_EVENT, onServices);
    return () => { window.removeEventListener(QUOTE_EMAIL_EVENT, onEmail); window.removeEventListener(QUOTE_SERVICES_EVENT, onServices); };
  }, []);

  const next = () => {
    if (!orders) { setErr({ orders: "Please choose your monthly order volume." }); (formRef.current?.querySelector('input[name="orders"]') as HTMLInputElement)?.focus(); return; }
    setErr({}); track("quote_step1", { orders }); setStep(2);
    setTimeout(() => document.getElementById("q-name")?.focus(), 50);
  };
  const back = () => { setStep(1); setTimeout(() => (formRef.current?.querySelector('input[name="orders"]:checked, input[name="orders"]') as HTMLInputElement)?.focus(), 0); };
  const set = (k: keyof Fields) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step === 1) { next(); return; }
    const form = e.currentTarget; const next_: typeof err = {}; let first: HTMLInputElement | null = null;
    for (const [k, msg] of [["name", "Please enter your name."], ["company", "Please enter your company name."], ["email", "Please enter a valid work email."]] as const) {
      const el = form.elements.namedItem(k) as HTMLInputElement;
      if (!f[k].trim() || !el.checkValidity()) { next_[k] = msg; first = first || el; }
    }
    setErr(next_);
    if (first) { first.focus(); return; }
    setBusy(true);
    const qs = new URLSearchParams(window.location.search);
    try {
      await submitLead({
        name: f.name, email: f.email, phone: f.phone, company: f.company, message: f.message, source: "onefulfillcenter-home-quote", role: "Fulfillment Quote",
        extraLines: [`Orders per month: ${orders}`, `Services: ${services.join(", ") || "Not specified"}`,
          ...["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].map((k) => (qs.get(k) ? `${k}: ${qs.get(k)}` : undefined))],
      });
      track("generate_lead", { orders, services: services.join(", ") });
      setDone({ name: f.name.split(" ")[0], email: f.email });
    } catch {
      setErr({ submit: "We couldn't send your request. Please try again, or call +1-888-815-0306." });
    }
    setBusy(false);
  };

  if (done) return (
    <div className="quote-form">
      <div className="done" role="status">
        <div className="tick"><svg viewBox="0 0 24 24" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></div>
        <h3>Thanks, {done.name}!</h3>
        <p>Your request is in. A fulfillment specialist will contact you at {done.email} with your custom plan.</p>
        <p style={{ marginTop: 14 }}>Need it sooner? Call <a className="link" href="tel:+18888150306">+1-888-815-0306</a>.</p>
      </div>
    </div>
  );

  return (
    <form className="quote-form" id="quote-form" noValidate onSubmit={onSubmit} ref={formRef}>
      <div className="qf-progress full" aria-hidden="true">
        <span className="qf-step on">1 · Your business</span><span className={`qf-step${step === 2 ? " on" : ""}`}>2 · Your details</span>
        <i><b id="qf-bar" style={{ width: step === 1 ? "50%" : "100%" }}></b></i>
      </div>
      <fieldset className="full qf-pane" id="qf-1" hidden={step !== 1}>
        <legend className="sr">Step 1 of 2: your business</legend>
        <div className="full"><p className="qf-q">How many orders do you ship a month?</p>
          <div className="chips chips-radio" role="radiogroup" aria-label="Orders per month" id="q-orders-group">
            {ORDERS.map(([v, label]) => (
              <label key={v}><input type="radio" name="orders" value={v} checked={orders === v} onChange={() => { setOrders(v); setErr({ ...err, orders: "" }); }} />{label}</label>
            ))}
          </div><p className="err" id="e-orders">{err.orders}</p></div>
        <div className="full" style={{ marginTop: "18px" }}><p className="qf-q">What do you need? <span className="opt">(pick any)</span></p>
          <div className="chips">
            {SERVICES.map((v) => (
              <label key={v}><input type="checkbox" name="services" value={v} checked={services.includes(v)} onChange={(e) => setServices(e.target.checked ? [...services, v] : services.filter((x) => x !== v))} />{v}</label>
            ))}
          </div></div>
        <button className="btn btn-primary qf-next" type="button" id="qf-next" onClick={next}>Next: your details <Arrow /></button>
      </fieldset>
      <fieldset className="full qf-pane" id="qf-2" hidden={step !== 2}>
        <legend className="sr">Step 2 of 2: your details</legend>
        <div className="qf-grid">
          <div><label htmlFor="q-name">Full name</label><input className="field" id="q-name" name="name" autoComplete="name" required aria-describedby="e-name" aria-invalid={!!err.name || undefined} value={f.name} onChange={set("name")} /><p className="err" id="e-name">{err.name}</p></div>
          <div><label htmlFor="q-company">Company</label><input className="field" id="q-company" name="company" autoComplete="organization" required aria-describedby="e-company" aria-invalid={!!err.company || undefined} value={f.company} onChange={set("company")} /><p className="err" id="e-company">{err.company}</p></div>
          <div><label htmlFor="q-email">Work email</label><input className="field" id="q-email" name="email" type="email" autoComplete="email" required aria-describedby="e-email" aria-invalid={!!err.email || undefined} value={f.email} onChange={set("email")} /><p className="err" id="e-email">{err.email}</p></div>
          <div><label htmlFor="q-phone">Phone <span className="opt">(optional)</span></label><input className="field" id="q-phone" name="phone" type="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} /></div>
          <div className="full"><label htmlFor="q-msg">Anything else? <span className="opt">(optional)</span></label><textarea className="field" id="q-msg" name="message" rows={3} placeholder="Products, current setup, timeline..." value={f.message} onChange={set("message")}></textarea></div>
        </div>
        {err.submit && <p className="err" role="alert">{err.submit}</p>}
        <div className="qf-actions"><button className="qf-back" type="button" id="qf-back" onClick={back}>Back</button><button className="btn btn-primary" type="submit" disabled={busy}>{busy ? "Sending…" : <>Get My Free Quote <Arrow /></>}</button></div>
      </fieldset>
      <p className="full fine">We only use your details to send your quote. No spam.</p>
    </form>
  );
}
