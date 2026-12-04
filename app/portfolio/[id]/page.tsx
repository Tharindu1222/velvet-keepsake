import Image from "next/image";
import { notFound } from "next/navigation";
import { LuxuryFadeIn } from "@/components/LuxuryFadeIn";
import SplitHeading from "@/components/SplitHeading";
import HorizontalScrollGallery from "@/components/HorizontalScrollGallery";
import PageHero from "@/components/home/PageHero";
import AnimatedButton from "@/components/home/AnimatedButton";
import { H2 } from "@/components/home/styles";
import { getSpotlightById, getShootImages } from "@/lib/data";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const shoot = await getSpotlightById(Number(id));
  return { title: shoot ? `${shoot.couple} · ${shoot.type}` : "Shoot" };
}

export default async function ShootDetailPage({ params }: Props) {
  const { id } = await params;
  const shoot = await getSpotlightById(Number(id));
  if (!shoot) notFound();

  const extraImages = await getShootImages(shoot.id);
  const gallery = [
    shoot.image,
    ...extraImages.map((i) => i.image).filter((img) => img !== shoot.image),
  ];

  return (
    <div className="bg-black text-white">
      <PageHero
        eyebrow={shoot.type}
        title={shoot.couple}
        copy={shoot.location}
        image={shoot.image}
      />

      <section className="pb-20 pt-10 lg:pb-28">
        <div className="mx-auto w-full max-w-[90rem] px-6 lg:px-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SplitHeading as="h2" className={H2}>
              Full gallery
            </SplitHeading>
            <p className="text-base leading-6 text-white/85">
              {gallery.length} {gallery.length === 1 ? "photo" : "photos"}
              {gallery.length > 1 ? " — scroll to explore" : ""}
            </p>
          </div>
        </div>

        {gallery.length === 0 ? (
          <p className="mx-auto mt-10 w-full max-w-[90rem] px-6 text-base leading-6 text-white/85 lg:px-12">
            No photos in this shoot yet.
          </p>
        ) : (
          <HorizontalScrollGallery
            itemWidth="min(78vw, 480px)"
            items={gallery.map((img, i) => (
              <div
                key={`${img}-${i}`}
                className="group relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#141414]"
              >
                <Image
                  src={img}
                  alt={`${shoot.couple} — photo ${i + 1}`}
                  fill
                  sizes="(max-width: 768px) 80vw, 480px"
                  className="scale-105 object-cover transition duration-700 ease-out group-hover:scale-110"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/20" />
                <span className="absolute bottom-5 left-5 font-display text-3xl italic leading-none text-white/75">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
            ))}
          />
        )}

        <div className="mx-auto w-full max-w-[90rem] px-6 lg:px-12">
          <LuxuryFadeIn>
            <div className="mt-16 flex flex-wrap gap-4">
              <AnimatedButton href="/contact">Reserve a shoot like this</AnimatedButton>
              <AnimatedButton href="/portfolio">Back to portfolio</AnimatedButton>
            </div>
          </LuxuryFadeIn>
        </div>
      </section>
    </div>
  );
}
