# Mahia Naz — The Painted Hall

A self-contained artist portfolio with a responsive 50-image collection and a separate, source-aware story chamber.

## Run locally

Use Node.js 18 or newer. From this folder, run `npm start` and open [http://127.0.0.1:4173](http://127.0.0.1:4173). The site uses built-in Node.js modules and requires no package installation.

Run `npm run verify` to check both pages, unique and valid IDs and links, all 50 gallery records and their three responsive image sizes, six story fragments and controls, reduced-motion styles, and supplied studio assets.

## Experience

- The home page presents 50 selected archive works with category filters, an expandable collection, portrait slides, and a keyboard- and touch-operable image viewer.
- Holographic lighting and a subtle pointer-driven 3D tilt add depth to the portrait, gallery frames, studio images, and story artwork without editing source photos.
- Layered frosted-glass panels, prismatic frame edges, and restrained glass lighting carry through both pages while keeping type and the photographs clear.
- Optional image-effect presets are applied in the browser only; the original photo files remain unchanged.
- The entrance layers gentle rain, candlelight and floor reflections over its clearly labeled concept backdrop, with an on-page motion control.
- The new homepage backdrop is the supplied AI-generated palace image. Its imagined painter is explicitly labeled fictional and kept separate from Mahia's genuine, unchanged portrait.
- The story chamber presents six randomly selected, source-labeled fragments. Visitors can choose a fragment, request browser-based narration, and toggle its storm effect.
- A theme control, responsive navigation, skip links, descriptive image text, and reduced-motion styles support different preferences and input methods.
- Instagram and Threads link to the supplied public profiles. The Hellcat Imagine Studio mark links back to the studio section.

## Images and story provenance

The project keeps the archive and supplied studio images in local assets. The storm-lit ruined-studio images are concept art, not documentary imagery of Mahia. Story copy distinguishes imaginative reflection from supplied biography and limited public-profile details. Optional narration uses a device-provided speech voice; no voice is cloned.

## Twenty signature visual motifs

The graphic system combines restrained effects and usable controls rather than stacking unrelated animations:

1. AI-generated ruined-palace backdrop, clearly labeled as fictional concept art.
2. Separate, unaltered portrait foreground in an architectural arch.
3. Pointer-responsive camera parallax across the scene.
4. Very slight 3D scene tilt, with a static mobile/reduced-motion fallback.
5. Prismatic glass sheen over the background.
6. Frosted-glass masthead and hero copy panel.
7. Layered teal, plum, and antique-gold edge lighting.
8. Subtle perspective tilt on gallery frames.
9. Holographic light reflection that follows a fine pointer.
10. Stained-glass rose control with a rotating detail.
11. Fine rain streaks over the concept scene.
12. Warm candle-glow blooms mapped to the background artwork.
13. Small floor-reflection rings.
14. Arched, responsive portrait framing.
15. Gradient glass frames around the archive cards.
16. Category-filtered collection with progressive expansion.
17. Optional client-side photo-effect presets; originals remain unchanged.
18. Keyboard/touch-operable image viewer with navigation.
19. Source-aware, selectable story fragments with opt-in speech.
20. Day/night palettes, a motion switch, focus states, and reduced-motion support.

`PORTFOLIO_MASTER_PROMPT.md` documents the current art direction and page scope. The supplied Piku photographs remain in `public/studio/`; the current portfolio prompt excludes a cat chapter from the interface.
