"use client";

import { useState, type FormEvent } from "react";
import { submitLead } from "@/utils/submitLead";

/** Footer newsletter signup (reference markup), sent to the shared createContact endpoint. */
export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<{ text: string; bad?: boolean }>({ text: "" });
  const [busy, setBusy] = useState(false);
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem("email") as HTMLInputElement;
    if (!email || !input.checkValidity()) { setMsg({ text: "Please enter a valid email address.", bad: true }); input.focus(); return; }
    setBusy(true);
    try {
      await submitLead({ email, source: "onefulfillcenter-footer-newsletter", subscribe: true, role: "Newsletter Subscriber" });
      setMsg({ text: "Thanks! You’re subscribed." }); setEmail("");
    } catch {
      setMsg({ text: "Something went wrong. Please try again or email marketing@onefulfillcenter.com.", bad: true });
    }
    setBusy(false);
  };
  return (
    <>
      <form className="news-form" noValidate aria-labelledby="news-title" onSubmit={onSubmit}>
        <label className="sr" htmlFor="news-email">Email address</label>
        <input className="field" id="news-email" name="email" type="email" placeholder="Enter your email" autoComplete="email" required
          value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={msg.bad || undefined} />
        <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? "Subscribing…" : "Subscribe"}</button>
      </form>
      <p className="news-msg" role="status" aria-live="polite" style={msg.bad ? { color: "#F87171" } : undefined}>{msg.text}</p>
    </>
  );
}
