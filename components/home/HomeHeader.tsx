"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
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

const menuLeft = navLinks.slice(0, 3);
const menuRight = navLinks.slice(3);

const shutterNavLinks = [
  { href: shutterBrand.home, label: "Home" },
  { href: `${shutterBrand.home}#services`, label: "Services" },
  { href: "/shutter-vibes/portfolio", label: "Portfolio" },
  { href: "/shutter-vibes/contact", label: "Contact" },
];

const shutterMenuLeft = shutterNavLinks.slice(0, 2);
const shutterMenuRight = shutterNavLinks.slice(2);

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

export default function HomeHeader({ menuBackground }: { menuBackground: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [openFor, setOpenFor] = useState(pathname);
  const menuId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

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

    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    const main = document.querySelector("main");
    const footer = document.querySelector("footer");
    if (main) main.inert = true;
    if (footer) footer.inert = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const dialog = menuRef.current;
    const focusables = () =>
      Array.from(dialog?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter(
        (el) => !el.hasAttribute("disabled") && el.tabIndex !== -1
      );

    requestAnimationFrame(() => {
      const items = focusables();
      (items[0] ?? dialog)?.focus();
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key !== "Tab" || !dialog) return;
      const items = focusables();
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey && (active === first || !dialog.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !dialog.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      if (main) main.inert = false;
      if (footer) footer.inert = false;
      (restoreFocusRef.current ?? menuButtonRef.current)?.focus();
    };
  }, [open]);

  if (pathname.startsWith("/admin")) return null;

  const onShutter = isShutterVibesPath(pathname);
  const headerLinks = onShutter ? shutterNavLinks : navLinks;
  const menuColumns = onShutter ? [shutterMenuLeft, shutterMenuRight] : [menuLeft, menuRight];
  const pill = onShutter
    ? {
        href: "/",
        name: brand.name,
        hint: "Wedding photography",
        current: false,
      }
    : {
        href: shutterVibes.href,
        name: shutterVibes.name,
        hint: "Portraits & events",
        current: pathname === shutterVibes.href || pathname.startsWith(`${shutterVibes.href}/`),
      };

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
              const active =
                link.href === "/" || link.href === shutterBrand.home
                  ? pathname === link.href
                  : pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className="group relative flex h-full items-center overflow-hidden px-4 text-base text-white transition-colors duration-500 hover:bg-gradient-to-b hover:from-transparent hover:to-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {link.label}
                  <span
                    aria-hidden
                    className={`absolute inset-x-0 bottom-0 h-px origin-left bg-white transition-transform duration-500 ${
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100"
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
              aria-label={`${pill.name} — ${pill.hint}`}
              title={pill.hint}
              className="inline-flex max-w-[42vw] items-center gap-1.5 truncate rounded-full border border-white/25 bg-transparent px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-white/80 transition hover:border-white/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:max-w-none sm:px-3.5"
            >
              {pill.name}
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls={menuId}
              aria-haspopup="dialog"
              onClick={() => setOpen((v) => !v)}
              className="relative flex h-10 w-10 items-center justify-center text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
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
            ref={menuRef}
            id={menuId}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            tabIndex={-1}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-40 flex flex-col bg-black outline-none"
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
                        key={link.href + link.label}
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
                          className="group relative inline-block overflow-hidden font-display text-[clamp(2rem,5vw,3.5rem)] leading-tight text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                        >
                          {link.label}
                          <span
                            aria-hidden
                            className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-white transition-transform duration-500 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                          />
                        </Link>
                      </motion.li>
                    ))}
                  </ul>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-6 border-t border-white/20 pt-6">
                <div className="flex flex-wrap items-center gap-6">
                  {!onShutter && (
                    <Link
                      href="/#faq"
                      onClick={() => setOpen(false)}
                      className="text-base text-white transition hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      FAQ
                    </Link>
                  )}
                  <Link
                    href={pill.href}
                    onClick={() => setOpen(false)}
                    className="text-base text-white/80 transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {pill.name}
                  </Link>
                </div>
                <SocialLinks />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
