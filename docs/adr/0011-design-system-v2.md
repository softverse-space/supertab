# ADR-0011: Design v2: color from the background, Lucide icons, Chrome style

- **Status:** Accepted
- **Date:** 2026-11-11

## Context
The first version looked amateurish: unicode and emoji icons, panels with no relation to the background, weak contrast on light photos, banding in the blur, sharply clipped panel content, Top Sites as a large empty panel. Goal: a look that matches Chrome (Material 3, "Customize Chrome") and the background.

## Decision
- **Color from the background (like Material You).** `src/lib/colors.ts` finds the dominant hue of the background (canvas 32×20, average weighted by saturation). Panels have a subtle tint of this hue. The accent snaps to the nearest "clean" hue, so it does not become olive or brown. The user can also choose a neutral color or 8 presets like in Chrome (`Settings.appearance.accent`).
- **No color flash.** The calculated tokens are in `localStorage` (`themeVars`), and `theme-init.js` sets them before the app starts.
- **Icons:** `@lucide/svelte` (ISC), imported one icon at a time (`@lucide/svelte/icons/<name>`). Unicode and emoji icons are not allowed. Weather icons are also from Lucide (`WeatherIcon.svelte`).
- **Search:** a full "pill" like in Chrome (52 px), a magnifier on the left, a search engine switch through the Google and YouTube favicons. Text that looks like an address opens as a URL.
- **Clock:** thin font (250), tabular digits, always white. A subtle dark vignette behind the clock keeps the contrast also on a light photo.
- **Top Sites:** no frame, directly on the background, centered, like the shortcuts in Chrome.
- **Panels:** subtle noise against banding, a light top edge, `saturate(130%)`. Content fades out softly at the edge where it continues (`scrollFade`).
- **Cards without a preview:** a favicon in an "app icon" (56 px), not an enlarged favicon on a colored area.
- **Recently closed:** hides internal pages and tabs without a title.

## Consequences
- Unsplash photos load with `crossOrigin="anonymous"`, so the extension can read their color. For a custom URL without CORS, the extension uses a neutral color.
- A new component uses tokens and Lucide icons. Give the reason for an exception in an ADR.
