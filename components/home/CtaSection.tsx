import AnimatedButton from "@/components/home/AnimatedButton";
import { H2, TEXT } from "@/components/home/styles";
import { homeImages } from "@/lib/content";

export default function CtaSection() {
  return (
    <section
      className="relative flex min-h-[90svh] items-center justify-center overflow-hidden bg-black bg-cover bg-center px-6 py-24 text-center lg:bg-fixed"
      style={{ backgroundImage: `url(${homeImages.cta})` }}
    >
      <div className="absolute inset-0 bg-black/45" />
      <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-transparent" />
      <div className="relative z-10 mx-auto max-w-3xl">
        <h2 className={H2}>Let Us Capture Your Wedding Journey</h2>
        <p className={`${TEXT} mx-auto mt-6 max-w-xl`}>
          Connect with us to discuss your photography needs, wherever in Sri
          Lanka your celebration awaits.
        </p>
        <div className="mt-10 flex justify-center">
          <AnimatedButton href="/contact">Get in Touch</AnimatedButton>
        </div>
      </div>
    </section>
  );
}
