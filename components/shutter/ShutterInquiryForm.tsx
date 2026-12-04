"use client";

import { FormEvent, useState } from "react";
import { ArrowIcon } from "@/components/home/AnimatedButton";

const SHOOT_TYPES = ["Portraits", "Events", "Brand"] as const;
type ShootType = (typeof SHOOT_TYPES)[number];

type Status = "idle" | "loading" | "ok" | "error";
type Errors = Partial<Record<"name" | "email" | "shootType" | "message", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LABEL = "font-body text-[11px] uppercase tracking-[0.3em] text-white/55";

/**
 * Shutter Vibes enquiry form. Stored through the existing inquiries API:
 * the shoot type travels as the package tag, and the preferred date is appended to the message.
 */
export default function ShutterInquiryForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);

    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const shootType = String(form.get("shootType") ?? "");
    const date = String(form.get("shootDate") ?? "").trim();
    const message = String(form.get("message") ?? "").trim();
    const website = String(form.get("website") ?? "");

    const next: Errors = {};
    if (name.length < 2) next.name = "Please enter at least 2 characters.";
    if (!EMAIL_RE.test(email)) next.email = "Please enter a valid email address.";
    if (!SHOOT_TYPES.includes(shootType as ShootType)) next.shootType = "Choose what you need photographed.";
    if (message.length < 10) next.message = "Please write at least 10 characters.";

    const fullMessage = date ? `${message}\n\n[Preferred date: ${date}]` : message;
    if (!next.message && fullMessage.length > 2000) next.message = "Message must be 2000 characters or fewer.";

    setFormError("");
    if (Object.keys(next).length > 0) {
      setErrors(next);
      setStatus("idle");
      const first = (["name", "email", "shootType", "message"] as const).find((k) => next[k]);
      if (first) formEl.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setErrors({});
    setStatus("loading");

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          message: fullMessage,
          package_name: `Shutter Vibes · ${shootType}`,
          website,
        }),
      });

      if (res.ok) {
        setStatus("ok");
        formEl.reset();
        return;
      }

      const data = await res.json().catch(() => null);
      setFormError(
        data && typeof data.error === "string" ? data.error : "Something went wrong. Please try again."
      );
      setStatus("error");
    } catch {
      setFormError("Network error. Please check your connection and try again.");
      setStatus("error");
    }
  }

  const fieldClass = (k: keyof Errors) =>
    `w-full border-b bg-transparent py-3 text-lg text-white outline-none transition-colors duration-300 placeholder:text-white/35 focus:border-white ${
      errors[k] ? "border-red-400" : "border-white/30"
    }`;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-9">
      <div>
        <label htmlFor="sv-name" className={`${LABEL} block`}>Name</label>
        <input id="sv-name" name="name" autoComplete="name" className={fieldClass("name")} />
        {errors.name && <p role="alert" className="mt-2 text-sm text-red-400">{errors.name}</p>}
      </div>

      <div>
        <label htmlFor="sv-email" className={`${LABEL} block`}>Email</label>
        <input id="sv-email" name="email" type="email" autoComplete="email" className={fieldClass("email")} />
        {errors.email && <p role="alert" className="mt-2 text-sm text-red-400">{errors.email}</p>}
      </div>

      <div>
        <label htmlFor="sv-shoot" className={`${LABEL} block`}>What do you need photographed?</label>
        <select
          id="sv-shoot"
          name="shootType"
          defaultValue=""
          className={`${fieldClass("shootType")} appearance-none [color-scheme:dark]`}
        >
          <option value="" disabled>Choose one</option>
          {SHOOT_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        {errors.shootType && <p role="alert" className="mt-2 text-sm text-red-400">{errors.shootType}</p>}
      </div>

      <div>
        <label htmlFor="sv-date" className={`${LABEL} block`}>Preferred date (optional)</label>
        <input
          id="sv-date"
          name="shootDate"
          type="date"
          className="w-full border-b border-white/30 bg-transparent py-3 text-lg text-white outline-none transition-colors duration-300 focus:border-white [color-scheme:dark]"
        />
      </div>

      <div>
        <label htmlFor="sv-message" className={`${LABEL} block`}>Message / location</label>
        <textarea
          id="sv-message"
          name="message"
          rows={4}
          maxLength={2000}
          placeholder="What is the shoot, where is it, and anything we should know."
          className={`${fieldClass("message")} resize-none placeholder:text-white/35`}
        />
        {errors.message && <p role="alert" className="mt-2 text-sm text-red-400">{errors.message}</p>}
      </div>

      {/* Honeypot: hidden from people, bots tend to fill it */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor="sv-website">Website</label>
        <input id="sv-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <button
        type="submit"
        disabled={status === "loading"}
        className="group inline-flex items-center gap-3 border border-[#F5EEDC] px-7 py-4 font-body text-sm uppercase tracking-[0.2em] text-[#F5EEDC] transition duration-300 hover:bg-[#F5EEDC] hover:text-black disabled:opacity-50"
      >
        {status === "loading" ? "Sending…" : "Send enquiry"}
        <ArrowIcon className="h-4 w-4" />
      </button>

      <div aria-live="polite" role="status">
        {status === "ok" && (
          <p className="text-base text-white/85">Received. We will be in touch shortly.</p>
        )}
      </div>
      {status === "error" && formError && (
        <p role="alert" className="text-base text-red-400">{formError}</p>
      )}
    </form>
  );
}
