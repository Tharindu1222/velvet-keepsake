import Image from "next/image";
import { LuxuryFadeIn } from "@/components/LuxuryFadeIn";
import AnimatedButton from "@/components/home/AnimatedButton";
import CtaSection from "@/components/home/CtaSection";
import PageHero from "@/components/home/PageHero";
import { CONTAINER, TEXT } from "@/components/home/styles";
import { getPageBlocks, getSingletonBlock } from "@/lib/data";

export const metadata = {
  title: "Reviews",
};

function QuoteIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-9 w-9 text-white/25" aria-hidden>
      <path d="M7.2 6C4.9 6 3 7.9 3 10.2V18h6.6v-7.8H6.4c0-1.1.9-2 2-2V6H7.2Zm9.6 0c-2.3 0-4.2 1.9-4.2 4.2V18h6.6v-7.8h-3.2c0-1.1.9-2 2-2V6h-1.2Z" />
    </svg>
  );
}

export default async function ReviewsPage() {
  const [quotes, cta] = await Promise.all([
    getPageBlocks("testimonial"),
    getSingletonBlock("cta"),
  ]);

  return (
    <div className="bg-black text-white">
      <PageHero
        eyebrow="Testimonials"
        title="Wedding testimonials"
        copy="What our clients say about their experience with us."
      />

      <section className={CONTAINER}>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {quotes.map((t, i) => (
            <LuxuryFadeIn key={t.id} delay={(i % 3) * 0.06}>
              <figure className="group relative h-full overflow-hidden rounded-2xl border border-white/10 bg-[#202622] transition-transform duration-500 hover:-translate-y-2">
                <Image
                  src={t.image}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover opacity-40 grayscale transition duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/20" />
                <div className="relative flex h-full flex-col p-6 lg:p-8">
                  <div className="flex items-start justify-between">
                    <QuoteIcon />
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-white/10">
                      <Image
                        src={t.image}
                        alt={t.title}
                        fill
                        sizes="64px"
                        className="object-cover grayscale"
                      />
                    </div>
                  </div>
                  <blockquote className={`${TEXT} mt-8 flex-1 text-white/85`}>
                    <p>{t.body}</p>
                  </blockquote>
                  <figcaption className="mt-6 font-display text-xl text-white">
                    {t.title}
                  </figcaption>
                </div>
              </figure>
            </LuxuryFadeIn>
          ))}
        </div>

        <div className="mt-12">
          <AnimatedButton href="/contact">Reserve Now</AnimatedButton>
        </div>
      </section>

      <CtaSection title={cta.title} copy={cta.body} image={cta.image} />
    </div>
  );
}
