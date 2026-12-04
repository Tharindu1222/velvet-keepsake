"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { setLenis } from "@/lib/smooth-scroll";

gsap.registerPlugin(ScrollTrigger);

/**
 * Mounted once at the root layout. Runs Lenis smooth scrolling on the public site and
 * drives it from GSAP's ticker so ScrollTrigger scrub/pin math reads the same scroll
 * position every frame. Touch devices keep native momentum scrolling (Lenis leaves
 * touch alone by default), reduced-motion users get native scrolling, and the admin
 * panel is excluded because it relies on nested native scroll areas.
 */
export default function ScrollSetup() {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true });
    if (isAdmin) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ lerp: 0.09, allowNestedScroll: true });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      setLenis(null);
    };
  }, [isAdmin]);

  return null;
}
