import { getPool } from "@/lib/db";
import type {
  HeroSlide,
  HeroStat,
  ServiceRow,
  SpotlightRow,
  ShootImage,
  PackageRow,
  PageBlock,
  PageBlockGroup,
  ShutterFrame,
  ShutterService,
  ShutterSettings,
} from "@/lib/db";
import {
  heroSlides as staticHeroSlides,
  heroStats as staticHeroStats,
  services as staticServices,
  spotlight as staticSpotlight,
  packages as staticPackages,
  categorySlides,
  testimonials,
  ctaContent,
  contactHero,
  homeImages,
  shutterFrames as staticShutterFramesContent,
  shutterServices as staticShutterServicesContent,
  shutterSettingsDefaults,
} from "@/lib/content";

// hero_kicker is shown as the tagline under the logo on the home hero.
export const defaultHeroSettings: Record<string, string> = {
  hero_kicker: "Your wedding story, framed beautifully across Sri Lanka.",
};

// about_intro_image is the photo beside the story text on the About page.
export const defaultAboutSettings: Record<string, string> = {
  about_intro_image:
    "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=1800&q=80",
};

export async function getHeroSlides(): Promise<HeroSlide[]> {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT id, image, place, sort_order FROM hero_slides ORDER BY sort_order ASC, id ASC"
    );
    const list = rows as HeroSlide[];
    if (list.length > 0) return list;
  } catch {
    // fall through to static fallback
  }
  return staticHeroSlides.map((s, i) => ({ id: -1 - i, image: s.image, place: s.place, sort_order: i }));
}

export async function getHeroStats(): Promise<HeroStat[]> {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT id, value, suffix, label, sort_order FROM hero_stats ORDER BY sort_order ASC, id ASC"
    );
    const list = rows as HeroStat[];
    if (list.length > 0) return list;
  } catch {
    // fall through to static fallback
  }
  return staticHeroStats.map((s, i) => ({ id: -1 - i, value: s.value, suffix: s.suffix, label: s.label, sort_order: i }));
}

export async function getHeroSettings(): Promise<Record<string, string>> {
  try {
    const pool = getPool();
    const [rows] = await pool.query("SELECT setting_key, setting_value FROM site_settings");
    const list = rows as { setting_key: string; setting_value: string }[];
    if (list.length > 0) {
      const map = { ...defaultHeroSettings };
      for (const row of list) {
        if (row.setting_key in defaultHeroSettings) map[row.setting_key] = row.setting_value;
      }
      return map;
    }
  } catch {
    // fall through to static fallback
  }
  return defaultHeroSettings;
}

export async function getAboutSettings(): Promise<Record<string, string>> {
  try {
    const pool = getPool();
    const [rows] = await pool.query("SELECT setting_key, setting_value FROM site_settings");
    const list = rows as { setting_key: string; setting_value: string }[];
    if (list.length > 0) {
      const map = { ...defaultAboutSettings };
      for (const row of list) {
        if (row.setting_key in defaultAboutSettings) map[row.setting_key] = row.setting_value;
      }
      return map;
    }
  } catch {
    // fall through to static fallback
  }
  return defaultAboutSettings;
}

export async function getServicesData(): Promise<ServiceRow[]> {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT id, title, copy, image, sort_order FROM services ORDER BY sort_order ASC, id ASC"
    );
    const list = rows as ServiceRow[];
    if (list.length > 0) return list;
  } catch {
    // fall through to static fallback
  }
  return staticServices.map((s, i) => ({ id: -1 - i, ...s, sort_order: i }));
}

export async function getSpotlightData(): Promise<SpotlightRow[]> {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT id, couple, type, location, image, sort_order FROM spotlight ORDER BY sort_order ASC, id ASC"
    );
    const list = rows as SpotlightRow[];
    if (list.length > 0) return list;
  } catch {
    // fall through to static fallback
  }
  return staticSpotlight.map((s, i) => ({ id: -1 - i, ...s, sort_order: i }));
}

export async function getSpotlightById(id: number): Promise<SpotlightRow | null> {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT id, couple, type, location, image, sort_order FROM spotlight WHERE id = :id",
      { id }
    );
    const list = rows as SpotlightRow[];
    if (list.length > 0) return list[0];
  } catch {
    // fall through
  }
  const all = await getSpotlightData();
  return all.find((s) => s.id === id) ?? null;
}

export async function getShootImages(spotlightId: number): Promise<ShootImage[]> {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT id, spotlight_id, image, sort_order FROM shoot_images WHERE spotlight_id = :spotlightId ORDER BY sort_order ASC, id ASC",
      { spotlightId }
    );
    return rows as ShootImage[];
  } catch {
    return [];
  }
}

export async function getPackagesData(): Promise<PackageRow[]> {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT id, category, name, subtitle, price, badge, features, is_featured, sort_order FROM packages ORDER BY sort_order ASC, id ASC"
    );
    const list = rows as PackageRow[];
    if (list.length > 0) {
      // DECIMAL columns come back as strings from mysql2
      return list.map((p) => ({ ...p, price: Number(p.price) }));
    }
  } catch {
    // fall through to static fallback
  }
  return staticPackages.map((p, i) => ({ id: -1 - i, ...p, sort_order: i }));
}

function block(
  group: PageBlockGroup,
  i: number,
  fields: Pick<PageBlock, "slot_key" | "eyebrow" | "title" | "body" | "image">
): PageBlock {
  return { id: -1 - i, group_key: group, sort_order: i, ...fields };
}

function fallbackPageBlocks(group: PageBlockGroup): PageBlock[] {
  if (group === "category") {
    return categorySlides.map((s, i) =>
      block("category", i, {
        slot_key: `category-${i}`,
        eyebrow: "",
        title: s.label,
        body: s.copy,
        image: s.image,
      })
    );
  }
  if (group === "testimonial") {
    return testimonials.map((t, i) =>
      block("testimonial", i, {
        slot_key: `testimonial-${i}`,
        eyebrow: "",
        title: t.name,
        body: t.quote,
        image: t.photo,
      })
    );
  }
  if (group === "cta") {
    return [
      block("cta", 0, {
        slot_key: "cta",
        eyebrow: "",
        title: ctaContent.title,
        body: ctaContent.copy,
        image: ctaContent.image,
      }),
    ];
  }
  if (group === "contact_hero") {
    return [
      block("contact_hero", 0, {
        slot_key: "contact_hero",
        eyebrow: contactHero.eyebrow,
        title: contactHero.title,
        body: contactHero.copy,
        image: contactHero.image,
      }),
    ];
  }
  return [
    block("menu", 0, {
      slot_key: "menu",
      eyebrow: "",
      title: "",
      body: "",
      image: homeImages.menuBackground,
    }),
  ];
}

export async function getSingletonBlock(
  group: "cta" | "contact_hero" | "menu"
): Promise<PageBlock> {
  const rows = await getPageBlocks(group);
  const row = rows[0] ?? fallbackPageBlocks(group)[0];
  if (!row) throw new Error(`Missing page block: ${group}`);
  return row;
}

export async function getPageBlocks(group: PageBlockGroup): Promise<PageBlock[]> {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT id, group_key, slot_key, eyebrow, title, body, image, sort_order
       FROM page_blocks WHERE group_key = :group
       ORDER BY sort_order ASC, id ASC`,
      { group }
    );
    const list = rows as PageBlock[];
    if (list.length > 0) return list;
  } catch {
    // fall through to static fallback
  }
  return fallbackPageBlocks(group);
}

function staticShutterFrames(): ShutterFrame[] {
  return staticShutterFramesContent.map((f, i) => ({
    id: -1 - i,
    title: f.title,
    category: f.category,
    image: f.image,
    featured: f.featured ? 1 : 0,
    sort_order: i,
  }));
}

export async function getShutterFrames(): Promise<ShutterFrame[]> {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT id, title, category, image, featured, sort_order FROM shutter_frames ORDER BY sort_order ASC, id ASC"
    );
    const list = rows as ShutterFrame[];
    if (list.length > 0) return list;
  } catch {
    // fall through to static fallback
  }
  return staticShutterFrames();
}

/** First 5 featured frames in order; if none are featured, the first 5 frames. */
export async function getFeaturedShutterFrames(): Promise<ShutterFrame[]> {
  const all = await getShutterFrames();
  const featured = all.filter((f) => Boolean(f.featured));
  return (featured.length > 0 ? featured : all).slice(0, 5);
}

export async function getShutterServices(): Promise<ShutterService[]> {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT id, slug, label, copy, image_1, image_2, sort_order FROM shutter_services ORDER BY sort_order ASC, id ASC"
    );
    const list = rows as ShutterService[];
    if (list.length > 0) return list;
  } catch {
    // fall through to static fallback
  }
  return staticShutterServicesContent.map((s, i) => ({ id: -1 - i, ...s, sort_order: i }));
}

export async function getShutterSettings(): Promise<ShutterSettings> {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT setting_key, setting_value FROM site_settings WHERE setting_key LIKE 'shutter\\_%'"
    );
    const list = rows as { setting_key: string; setting_value: string }[];
    const map: ShutterSettings = { ...shutterSettingsDefaults };
    for (const row of list) {
      if (row.setting_key in shutterSettingsDefaults && row.setting_value.trim() !== "") {
        map[row.setting_key as keyof ShutterSettings] = row.setting_value;
      }
    }
    return map;
  } catch {
    return { ...shutterSettingsDefaults };
  }
}
