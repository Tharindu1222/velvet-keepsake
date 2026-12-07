# Shoot Full Gallery — Magazine Layout

**Status:** Approved (option A)  
**Page:** `/portfolio/[id]` Full gallery section

## Decision

Replace `HorizontalScrollGallery` with the same 12-column magazine rhythm used on Shutter Vibes portfolio:

- Desktop: alternating `col-span-7` / `col-span-5`, offset every other tile (`mt-32`)
- Mobile: single column stack
- Caption: index `01` under each frame (couple name optional / light)
- Drop “scroll to explore”; show photo count only
- Keep PageHero, CTAs, and data loading (`getShootImages`) unchanged

## Out of scope

Lightbox, filters, restoring old `GalleryGrid` / horizontal scrub.
