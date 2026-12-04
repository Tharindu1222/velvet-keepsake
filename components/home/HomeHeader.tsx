"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Wordmark from "@/components/home/Wordmark";
import SocialLinks from "@/components/home/SocialLinks";
import { brand, isShutterVibesPath, shutterBrand, shutterVibes } from "@/lib/content";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/packages", label: "Packages" },
  { href: "/contact", label: "Contact" },
];

const menuLeft = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About us" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/reviews", label: "Reviews" },
];

const menuRight = [
  { href: "/contact", label: "Contact Us" },
  { href: "/packages", label: "Packages" },
];

// Shutter Vibes navigation, shown on /shutter-vibes and its sub-pages.
const shutterNavLinks = [
  { href: shutterBrand.home, label: "Home" },
  { href: "/shutter-vibes/portfolio", label: "Portfolio" },
  { href: "/shutter-vibes/contact", label: "Contact" },
];

const shutterMenuLeft = [
  { href: shutterBrand.home, label: "Home" },
  { href: `${shutterBrand.home}#services`, label: "Services" },
  { href: "/shutter-vibes/portfolio", label: "Portfolio" },
];

const shutterMenuRight = [
  { href: "/shutter-vibes/contact", label: "Contact Us" },
  { href: "/shutter-vibes/contact", label: "Start an enquiry" },
];

export default function HomeHeader({ menuBackground }: { menuBackground: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [openFor, setOpenFor] = useState(pathname);

  // Close the menu when the route changes (state derived during render, no effect).
  if (openFor !== pathname) {
    setOpenFor(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (pathname.startsWith("/admin")) return null;

  const onShutter = isShutterVibesPath(pathname);
  const headerLinks = onShutter ? shutterNavLinks : navLinks;
  const menuColumns = onShutter ? [shutterMenuLeft, shutterMenuRight] : [menuLeft, menuRight];
  const pill = onShutter
    ? { href: "/", name: brand.name, current: false }
    : { href: shutterVibes.href, name: shutterVibes.name, current: pathname === shutterVibes.href };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
          scrolled || open
            ? "border-b border-white/10 bg-black/60 backdrop-blur-md"
            : "border-b border-transparent bg-gradient-to-b from-black/55 to-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 w-full max-w-[90rem] items-center justify-between px-6 lg:h-20 lg:px-12">
          {onShutter ? (
            <Link href={shutterBrand.home} aria-label="Shutter Vibes, home" className="min-w-0 shrink">
              <Image
                src={shutterBrand.logo}
                alt="Shutter Vibes"
                width={shutterBrand.logoWidth}
                height={shutterBrand.logoHeight}
                className="h-10 w-auto max-w-[34vw] object-contain object-left sm:h-12 lg:h-14"
              />
            </Link>
          ) : (
            <Link href="/" aria-label="Velvet Keepsake, home" className="min-w-0 shrink">
              <Wordmark size="header" className="max-w-[34vw] object-contain object-left sm:max-w-none" />
            </Link>
          )}

          <nav aria-label="Primary" className="hidden h-full lg:flex">
            {headerLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className="group relative flex h-full items-center overflow-hidden px-4 text-base text-white transition-colors duration-500 hover:bg-gradient-to-b hover:from-transparent hover:to-white/[0.08]"
                >
                  {link.label}
                  <span
                    aria-hidden
                    className={`absolute inset-x-0 bottom-0 h-px origin-left bg-white transition-transform duration-500 ${
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href={pill.href}
              aria-current={pill.current ? "page" : undefined}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F3F3] px-3 py-2 text-[11px] font-medium text-black transition hover:bg-white sm:gap-2 sm:px-4 sm:text-sm"
            >
              {pill.name}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5" aria-hidden>
                <path d="M7 17 17 7" strokeLinecap="round" />
                <path d="M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((v) => !v)}
            className="relative flex h-10 w-10 items-center justify-center text-white"
          >
            <span className="relative block h-4 w-7">
              <span
                className={`absolute left-0 block h-px w-full bg-current transition-all duration-300 ${
                  open ? "top-1/2 rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 top-1/2 block h-px w-full bg-current transition-opacity duration-300 ${
                  open ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`absolute left-0 block h-px w-full bg-current transition-all duration-300 ${
                  open ? "top-1/2 -rotate-45" : "top-full"
                }`}
              />
            </span>
          </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            role="dialog"
            aria-label="Site menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-40 flex flex-col bg-black"
          >
            <Image
              src={menuBackground}
              alt=""
              fill
              sizes="100vw"
              className="object-cover opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/90" />

            <div className="relative mx-auto flex w-full max-w-[90rem] flex-1 flex-col justify-between px-6 pb-8 pt-28 lg:px-12">
              <div className="grid gap-10 md:grid-cols-2">
                {menuColumns.map((column, c) => (
                  <ul key={c} className="flex flex-col gap-3">
                    {column.map((link, i) => (
                      <motion.li
                        key={link.href}
                        initial={{ opacity: 0, y: 28 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: 0.1 + (c * 4 + i) * 0.05,
                          duration: 0.6,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                      >
                        <Link
                          href={link.href}
                          onClick={() => setOpen(false)}
                          className="group relative inline-block overflow-hidden font-display text-[clamp(2rem,5vw,3.5rem)] leading-tight text-white"
                        >
                          {link.label}
                          <span
                            aria-hidden
                            className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-white transition-transform duration-500 group-hover:scale-x-100"
                          />
                        </Link>
                      </motion.li>
                    ))}
                  </ul>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-6 border-t border-white/20 pt-6">
                <Link
                  href="/#faq"
                  onClick={() => setOpen(false)}
                  className="text-base text-white transition hover:opacity-70"
                >
                  FAQ
                </Link>
                <SocialLinks />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
