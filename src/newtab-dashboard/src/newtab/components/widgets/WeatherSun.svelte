<script lang="ts">
  import { t } from '$lib/i18n';
  import Sunrise from '@lucide/svelte/icons/sunrise';
  import Sunset from '@lucide/svelte/icons/sunset';
  import { clock, dayLength, dayProgress, type WeatherDay } from '$lib/weather';

  let { day, now }: { day: WeatherDay; now: string } = $props();

  // An elliptic arc from sunrise (left) to sunset (right).
  const CX = 100;
  const CY = 40;
  const RX = 86;
  const RY = 32;
  const ARC = `M ${CX - RX} ${CY} A ${RX} ${RY} 0 0 1 ${CX + RX} ${CY}`;

  const progress = $derived(dayProgress(now, day));
  const sun = $derived.by(() => {
    if (progress === undefined) return undefined;
    const a = Math.PI * (1 - progress);
    return { x: CX + RX * Math.cos(a), y: CY - RY * Math.sin(a) };
  });
  const uvLabel = $derived(day.uv < 3 ? t.weatherWidget.uvLow : day.uv < 6 ? t.weatherWidget.uvModerate : day.uv < 8 ? t.weatherWidget.uvHigh : t.weatherWidget.uvVeryHigh);
</script>

<div class="sun">
  <div class="end">
    <span class="ic"><Sunrise size={16} strokeWidth={1.75} /></span>
    <strong>{clock(day.sunrise)}</strong>
    <span class="muted">{t.weatherWidget.sunrise}</span>
  </div>
  <svg viewBox="0 0 200 46" aria-hidden="true">
    <line x1="4" x2="196" y1={CY} y2={CY} class="horizon" />
    <path d={ARC} class="track" pathLength="100" />
    {#if progress !== undefined && sun}
      <path d={ARC} class="done" pathLength="100" stroke-dasharray="{progress * 100} 100" />
      <circle cx={sun.x} cy={sun.y} r="9" class="halo" />
      <circle cx={sun.x} cy={sun.y} r="4.5" class="disc" />
    {/if}
  </svg>
  <div class="end right">
    <span class="ic"><Sunset size={16} strokeWidth={1.75} /></span>
    <strong>{clock(day.sunset)}</strong>
    <span class="muted">{t.weatherWidget.sunset}</span>
  </div>
  <p class="meta muted">
    {t.weatherWidget.dayLength} {dayLength(day)}{#if day.uv > 0}&ensp;·&ensp;UV {Math.round(day.uv)} ({uvLabel}){/if}
  </p>
</div>

<style>
  .sun {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: end;
    column-gap: calc(10px * var(--s));
    font-size: 0.8rem;
    width: 100%;
    max-width: calc(440px * var(--s));
    margin: 0 auto;
  }
  .end {
    display: grid;
    justify-items: start;
    line-height: 1.25;
    font-variant-numeric: tabular-nums;
  }
  .end.right {
    justify-items: end;
  }
  .ic {
    color: var(--wx-sun);
    display: inline-grid;
  }
  .muted {
    color: var(--text-muted);
    font-size: var(--fs-xs);
  }
  svg {
    width: 100%;
    max-width: calc(220px * var(--s));
    height: calc(42px * var(--s));
    justify-self: center;
    overflow: visible;
  }
  .horizon {
    stroke: var(--card-border-hover);
    stroke-width: 1;
  }
  .track {
    fill: none;
    stroke: var(--text-muted);
    stroke-width: 1.25;
    stroke-dasharray: 2 3;
    opacity: 0.6;
  }
  .done {
    fill: none;
    stroke: var(--wx-sun);
    stroke-width: 2;
    stroke-linecap: round;
  }
  .halo {
    fill: color-mix(in srgb, var(--wx-sun) 25%, transparent);
  }
  .disc {
    fill: var(--wx-sun);
  }
  .meta {
    grid-column: 1 / -1;
    text-align: center;
    margin: 2px 0 0;
  }
</style>
