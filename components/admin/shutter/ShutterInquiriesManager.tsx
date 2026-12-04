"use client";

import { useCallback, useEffect, useState } from "react";
import type { Inquiry } from "@/lib/db";
import { apiJson, LoadError } from "@/components/admin/shutter/shared";

const SHOOT_TAG = /\[Package interest:\s*Shutter Vibes\s*·\s*([^\]]*)\]/;
const DATE_TAG = /\[Preferred date:\s*([^\]]*)\]/;

function parseMessage(message: string) {
  const shoot = SHOOT_TAG.exec(message)?.[1].trim() || "";
  const date = DATE_TAG.exec(message)?.[1].trim() || "";
  const body = message
    .replace(new RegExp(SHOOT_TAG.source, "g"), "")
    .replace(new RegExp(DATE_TAG.source, "g"), "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return { shoot, date, body };
}

export default function ShutterInquiriesManager() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const data = await apiJson<Inquiry[]>(
        "/api/inquiries?brand=shutter",
        undefined,
        "Could not load inquiries"
      );
      setInquiries(Array.isArray(data) ? data : []);
    } catch (err) {
      setInquiries([]);
      setLoadError(err instanceof Error ? err.message : "Could not load inquiries.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function remove(id: number) {
    if (!confirm("Delete this inquiry?")) return;
    setDeletingId(id);
    setActionError("");
    try {
      await apiJson(`/api/inquiries/${id}`, { method: "DELETE" }, "Could not delete inquiry");
      setInquiries((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not delete inquiry.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      <h2 className="font-display text-2xl font-light">Inquiries</h2>
      <p className="mt-1 mb-6 text-sm text-[#8E8E93]">
        Messages submitted through the Shutter Vibes contact form.
      </p>
      {actionError && (
        <p role="alert" className="mb-4 text-sm text-red-400">
          {actionError}
        </p>
      )}
      {loading ? (
        <p className="text-sm text-[#8E8E93]">Loading…</p>
      ) : loadError ? (
        <LoadError message={loadError} onRetry={load} />
      ) : inquiries.length === 0 ? (
        <p className="text-sm text-[#8E8E93]">No inquiries yet.</p>
      ) : (
        <div className="space-y-4">
          {inquiries.map((inq) => {
            const { shoot, date, body } = parseMessage(inq.message);
            return (
              <article key={inq.id} className="border border-white/10 bg-[#141414] p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg text-white">{inq.name}</h3>
                    <a
                      href={`mailto:${inq.email}`}
                      className="text-sm text-[#E5A93C] hover:underline"
                    >
                      {inq.email}
                    </a>
                    {shoot && (
                      <span className="ml-3 border border-[#E5A93C]/60 px-2 py-0.5 text-[10px] tracking-[0.2em] uppercase text-[#E5A93C]">
                        {shoot}
                      </span>
                    )}
                  </div>
                  <div className="text-right text-[11px] text-[#8E8E93]">
                    {date && <p>Preferred date: {date}</p>}
                    <p>Received {new Date(inq.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-[#C7C7CC]">
                  {body}
                </p>
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => remove(inq.id)}
                    disabled={deletingId === inq.id}
                    className="border border-white/15 px-4 py-1.5 text-[10px] tracking-[0.2em] uppercase text-[#8E8E93] transition hover:border-red-400 hover:text-red-400 disabled:opacity-50"
                  >
                    {deletingId === inq.id ? "Deleting…" : "Delete"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
