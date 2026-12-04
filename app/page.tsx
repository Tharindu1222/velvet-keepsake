import HomeHero from "@/components/HomeHero";
import CategorySlides from "@/components/CategorySlides";
import SpotlightGrid from "@/components/SpotlightGrid";
import TestimonialsGrid from "@/components/TestimonialsGrid";
import IntroSection from "@/components/home/IntroSection";
import HomeFaq from "@/components/home/HomeFaq";
import CtaSection from "@/components/home/CtaSection";
import { getHeroSettings, getHeroSlides, getPageBlocks, getSingletonBlock, getSpotlightData } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [heroSlides, heroSettings, spotlight, categories, quotes, cta] = await Promise.all([
    getHeroSlides(),
    getHeroSettings(),
    getSpotlightData(),
    getPageBlocks("category"),
    getPageBlocks("testimonial"),
    getSingletonBlock("cta"),
  ]);

  return (
    <div className="wl-home relative bg-black text-white">
      <HomeHero slides={heroSlides} tagline={heroSettings.hero_kicker} />

      <div className="relative z-10 bg-black">
        <IntroSection />
        <CategorySlides
          slides={categories.map((b) => ({
            id: b.id,
            label: b.title,
            copy: b.body,
            image: b.image,
          }))}
        />
        <SpotlightGrid items={spotlight} />
        <TestimonialsGrid
          items={quotes.map((b) => ({
            id: b.id,
            name: b.title,
            photo: b.image,
            quote: b.body,
          }))}
        />
        <CtaSection title={cta.title} copy={cta.body} image={cta.image} />
        <HomeFaq />
      </div>
    </div>
  );
}
