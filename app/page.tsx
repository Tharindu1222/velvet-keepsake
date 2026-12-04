import HomeHero from "@/components/HomeHero";
import CategorySlides from "@/components/CategorySlides";
import SpotlightGrid from "@/components/SpotlightGrid";
import TestimonialsGrid from "@/components/TestimonialsGrid";
import IntroSection from "@/components/home/IntroSection";
import HomeFaq from "@/components/home/HomeFaq";
import CtaSection from "@/components/home/CtaSection";
import { getHeroSettings, getHeroSlides, getSpotlightData } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [heroSlides, heroSettings, spotlight] = await Promise.all([
    getHeroSlides(),
    getHeroSettings(),
    getSpotlightData(),
  ]);

  return (
    <div className="wl-home relative bg-black text-white">
      <HomeHero slides={heroSlides} tagline={heroSettings.hero_kicker} />

      <div className="relative z-10 bg-black">
        <IntroSection />
        <CategorySlides />
        <SpotlightGrid items={spotlight} />
        <TestimonialsGrid />
        <CtaSection />
        <HomeFaq />
      </div>
    </div>
  );
}
