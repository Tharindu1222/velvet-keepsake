"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { LuxuryFadeIn } from "@/components/LuxuryFadeIn";
import { ClipReveal } from "@/components/shutter/ShutterMotion";

export type ShutterFrame = {
  id: string;
  title: string;
  category: "Portraits" | "Events" | "Brand";
  image: string;
};

const categories = ["All", "Portraits", "Events", "Brand"] as const;

// Magazine rhythm: tiles alternate between wide and narrow, with offsets on every other row.
const rhythm = [
  "lg:col-span-7",
  "lg:col-span-5 lg:mt-32",
  "lg:col-span-5",
  "lg:col-span-7 lg:mt-32",
];

const LABEL = "font-body text-[11px] uppercase tracking-[0.3em] text-white/55";

/** Underline-style category index and keyword field, with a magazine-style grid of frames. */
export default function ShutterPortfolio({ frames }: { frames: ShutterFrame[] }) {
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return frames.filter((f) => {
      const matchesCategory = category === "All" || f.category === category;
      const matchesQuery =
        q === "" || f.title.toLowerCase().includes(q) || f.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [frames, category, query]);

  const filtersActive = category !== "All" || query.trim() !== "";

  function clearAll() {
    setCategory("All");
    setQuery("");
  }

  return (
    <div>
      <div className="flex flex-col gap-8 border-y border-white/15 py-6 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-x-8 gap-y-3">
          {categories.map((c) => {
            const selected = c === category;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={selected}
                onClick={() => setCategory(c)}
                className={`font-display text-2xl uppercase tracking-tight transition ${
                  selected ? "text-[#F5EEDC] underline underline-offset-8" : "text-white/40 hover:text-white/80"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-6">
          <input
            type="search"
            aria-label="Keyword"
            placeholder="Keyword"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full border-b border-white/30 bg-transparent py-2 text-sm text-white placeholder:text-white/40 focus:border-white focus:outline-none lg:w-72"
          />
          {filtersActive && (
            <button
              type="button"
              onClick={clearAll}
              className={`shrink-0 ${LABEL} transition hover:text-white`}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <p className={`mt-6 ${LABEL}`} aria-live="polite">
        {String(visible.length).padStart(2, "0")} {visible.length === 1 ? "frame" : "frames"}
      </p>

      {visible.length === 0 ? (
        <div className="py-32">
          <p className="font-display text-5xl uppercase text-[#F5EEDC]">Nothing here yet.</p>
          <p className="mt-4 text-white/70">Try another keyword or pick a different category.</p>
        </div>
      ) : (
        <ul className="mt-10 grid grid-cols-1 gap-x-6 gap-y-16 lg:grid-cols-12">
          {visible.map((frame, i) => (
            <li key={frame.id} className={rhythm[i % rhythm.length]}>
              <LuxuryFadeIn delay={(i % 2) * 0.08}>
                <figure>
                  <ClipReveal className="relative aspect-[4/5] overflow-hidden bg-[#141414]">
                    <Image
                      src={frame.image}
                      alt={frame.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 60vw"
                      className="object-cover transition duration-700 ease-out hover:scale-105"
                    />
                  </ClipReveal>
                  <figcaption className="mt-4 flex items-baseline justify-between gap-4 border-t border-white/15 pt-3">
                    <span className={LABEL}>
                      {String(i + 1).padStart(2, "0")} — {frame.category}
                    </span>
                    <h2 className="font-display text-2xl uppercase tracking-tight text-white">{frame.title}</h2>
                  </figcaption>
                </figure>
              </LuxuryFadeIn>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
