"use client";

import { FormEvent, Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowIcon } from "@/components/home/AnimatedButton";

type Props = {
  title?: string;
  submitLabel?: string;
  /** Package the visitor is inquiring about. Falls back to `?package=`. */
  defaultPackage?: string;
};

type FieldName = "name" | "email" | "wedding_date" | "message";
type FieldErrors = Partial<Record<FieldName, string>>;
type Status = "idle" | "loading" | "ok" | "error";

const FIELD_NAMES: FieldName[] = ["name", "email", "wedding_date", "message"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FIELDS: {
  name: FieldName;
  label: string;
  type: string;
  autoComplete?: string;
}[] = [
  { name: "name", label: "Name", type: "text", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "wedding_date", label: "Wedding date", type: "date" },
];

function validate(values: {
  name: string;
  email: string;
  message: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  const name = values.name.trim();
  const message = values.message.trim();
  if (name.length < 2) errors.name = "Please enter at least 2 characters.";
  if (!EMAIL_RE.test(values.email.trim()))
    errors.email = "Please enter a valid email address.";
  if (message.length < 10)
    errors.message = "Please write at least 10 characters.";
  else if (message.length > 2000)
    errors.message = "Message must be 2000 characters or fewer.";
  return errors;
}

function InquiryFormInner({
  title,
  submitLabel = "Send inquiry",
  defaultPackage,
}: Props) {
  const searchParams = useSearchParams();
  const packageName = (defaultPackage ?? searchParams.get("package") ?? "")
    .trim()
    .slice(0, 255);

  const [status, setStatus] = useState<Status>("idle");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");

  function clearError(field: FieldName) {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);

    const values = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      message: String(form.get("message") ?? ""),
    };
    const clientErrors = validate(values);
    setFormError("");
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setStatus("idle");
      const first = FIELD_NAMES.find((f) => clientErrors[f]);
      if (first) formEl.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setFieldErrors({});
    setStatus("loading");

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          wedding_date: form.get("wedding_date") || null,
          message: values.message.trim(),
          website: String(form.get("website") ?? ""),
          ...(packageName ? { package_name: packageName } : {}),
        }),
      });

      if (res.ok) {
        setStatus("ok");
        formEl.reset();
        return;
      }

      const data = await res.json().catch(() => null);
      if (res.status === 422 && Array.isArray(data?.issues)) {
        const next: FieldErrors = {};
        for (const issue of data.issues as { path?: string; message?: string }[]) {
          const key = FIELD_NAMES.find((f) => f === issue.path);
          if (key && !next[key]) next[key] = issue.message || "Invalid value.";
        }
        setFieldErrors(next);
        setFormError(
          Object.keys(next).length > 0
            ? "Please fix the highlighted fields."
            : "Please check your details and try again."
        );
      } else {
        setFormError(
          (data && typeof data.error === "string" && data.error) ||
            "Something went wrong. Please try again."
        );
      }
      setStatus("error");
    } catch {
      setFormError("Network error. Please check your connection and try again.");
      setStatus("error");
    }
  }

  const labelClass = "mb-2 block text-base text-white/85";
  const inputClass = (field: FieldName) =>
    `w-full rounded-lg border bg-white/[0.03] px-4 py-3 text-base text-white outline-none transition-colors duration-300 placeholder:text-white/40 focus:border-white/60 focus-visible:ring-2 focus-visible:ring-white/30 [color-scheme:dark] ${
      fieldErrors[field] ? "border-red-400" : "border-white/15"
    }`;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-7">
      {title && <h2 className="font-display text-2xl text-white">{title}</h2>}

      {packageName && (
        <div className="rounded-xl border border-white/40 bg-[#202622] px-6 py-5">
          <p className="font-display text-lg italic text-white/75">Selected package</p>
          <p className="mt-1 font-display text-3xl leading-tight text-white">{packageName}</p>
        </div>
      )}

      {FIELDS.map((field) => (
        <div key={field.name} className="group">
          <label htmlFor={`inquiry-${field.name}`} className={labelClass}>
            {field.label}
          </label>
          <input
            id={`inquiry-${field.name}`}
            name={field.name}
            type={field.type}
            autoComplete={field.autoComplete}
            required={field.name !== "wedding_date"}
            aria-invalid={fieldErrors[field.name] ? true : undefined}
            aria-describedby={
              fieldErrors[field.name] ? `inquiry-${field.name}-error` : undefined
            }
            onChange={() => clearError(field.name)}
            className={inputClass(field.name)}
          />
          {fieldErrors[field.name] && (
            <p
              id={`inquiry-${field.name}-error`}
              role="alert"
              className="mt-2 text-sm text-red-400"
            >
              {fieldErrors[field.name]}
            </p>
          )}
        </div>
      ))}

      <div className="group">
        <label htmlFor="inquiry-message" className={labelClass}>
          Message / location
        </label>
        <textarea
          id="inquiry-message"
          name="message"
          required
          rows={5}
          maxLength={2000}
          placeholder="Tell us about your celebration and city…"
          aria-invalid={fieldErrors.message ? true : undefined}
          aria-describedby={
            fieldErrors.message ? "inquiry-message-error" : undefined
          }
          onChange={() => clearError("message")}
          className={`${inputClass("message")} resize-none`}
        />
        {fieldErrors.message && (
          <p
            id="inquiry-message-error"
            role="alert"
            className="mt-2 text-sm text-red-400"
          >
            {fieldErrors.message}
          </p>
        )}
      </div>

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: "-10000px",
          width: 1,
          height: 1,
          overflow: "hidden",
        }}
      >
        <label htmlFor="inquiry-website">Website</label>
        <input
          id="inquiry-website"
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>

      <motion.button
        type="submit"
        disabled={status === "loading"}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.2 }}
        className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-lg border border-white/5 bg-black/75 bg-[linear-gradient(64deg,#141414,transparent)] px-6 py-3 text-base text-white shadow-[0_2px_5px_rgba(50,50,50,0.2)] backdrop-blur-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-50"
      >
        <span className="relative z-[4]">
          {status === "loading" ? "Sending…" : submitLabel}
        </span>
        <ArrowIcon className="relative z-[4] h-4 w-4" />
        <span
          aria-hidden
          className="absolute inset-y-0 left-0 z-[3] w-0 bg-[#202622] transition-[width] duration-500 ease-out group-hover:w-full motion-reduce:transition-none"
        />
      </motion.button>

      <div aria-live="polite" role="status">
        {status === "ok" && (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-base text-white/85"
          >
            Received — we will connect with you shortly.
          </motion.p>
        )}
      </div>
      {status === "error" && formError && (
        <motion.p
          role="alert"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-base text-red-400"
        >
          {formError}
        </motion.p>
      )}
    </form>
  );
}

export default function InquiryForm(props: Props) {
  return (
    <Suspense
      fallback={<div aria-hidden="true" className="min-h-[28rem]" />}
    >
      <InquiryFormInner {...props} />
    </Suspense>
  );
}
