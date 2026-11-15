# ADR-0019: Weather widget v2: content by size and weather colors

- **Status:** Accepted
- **Date:** 2026-11-11

## Context
The weather widget always showed the same content: the temperature, three values and 3 days. A large panel had empty space. In a small panel, the content did not fit. All icons had one color, so the weather was hard to read at a glance.

## Decision
- **Content by size.** The function `weatherLayout(width, height)` in `src/lib/weather.ts` selects the widget parts by the size of the panel content. It calculates the size in px at interface size 1 (ADR-0017). It adds the parts in this order:
  1. Header: icon, temperature, city, condition, today's high and low, short precipitation forecast. A small panel shows only one line.
  2. Hourly forecast: temperature curve, icons, precipitation probability.
  3. Days: tiles for the next days.
  4. Values (feels-like temperature, wind, humidity, pressure). In a wide panel they are in the header. In a narrower panel they are a row of chips.
  5. A tall panel shows a list of 7 days with temperature bars instead of the tiles. The bars have a shared scale.
  6. Sun path: sunrise, sunset, day length and UV index.
  The remaining space makes the temperature curve and the day rows larger.
- **Weather colors.** The `--wx-*` tokens in `src/newtab/app.css` have values for dark and light mode (ADR-0010): sun yellow, moon light purple, clouds gray-blue, rain blue, snow icy, lightning white with a yellow glow (yellow in light mode). The temperature scale `--wx-t-*` colors the temperature curve and the bars.
- **Icons.** The icons are still from Lucide (ADR-0011). `WeatherIcon.svelte` colors the separate parts of an icon (cloud, sun, drops, lightning) by the order of the elements in the SVG. The main icon has a subtle animation. With `prefers-reduced-motion`, the animation is off.
- **Panel glow.** `Panel.svelte` has the property `glow`: a subtle light in the top right corner in the color of the current weather.
- **Data.** Open-Meteo also returns the hourly forecast, wind gusts and direction, humidity, pressure, sunrise and sunset, UV index and 7 days. The extension still sends only the city coordinates to the service (ADR-0008). The cache key has a version (`v2:`), so that the widget does not use the old data shape.

## Considered options
- CSS container queries: only CSS would handle the layout. Disadvantage: CSS cannot decide which part fits, and it cannot change the number of hours and days.
- Custom colored icons (SVG): more options. Disadvantage: a different style from the rest of the interface, and a violation of ADR-0011.

## Consequences
- The part heights in `weatherLayout` must match the component styles. When a style changes, update the `L` constants.
- The icon coloring depends on the element order in the Lucide icons. A new Lucide version can change the order. Then update the selectors in `WeatherIcon.svelte`.
