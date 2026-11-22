<script lang="ts">
  import { t } from '$lib/i18n';
  import { clock, describeWeather, tempColor, type WeatherHour } from '$lib/weather';
  import WeatherIcon from './WeatherIcon.svelte';

  let { hours, chart = 36 }: { hours: WeatherHour[]; /** Height of the curve in px at interface scale 1. */ chart?: number } =
    $props();

  const id = $props.id();
  /** Width of one hour in the SVG coordinates. The SVG stretches to the full width. */
  const STEP = 10;
  const TOP = 18;
  const BOTTOM = 35;

  const range = $derived.by(() => {
    const t = hours.map((h) => h.temperature);
    const lo = Math.min(...t);
    const hi = Math.max(...t);
    return { lo, span: Math.max(hi - lo, 4) };
  });
  const points = $derived(
    hours.map((h, i) => ({
      x: (i + 0.5) * STEP,
      y: BOTTOM - ((h.temperature - range.lo) / range.span) * (BOTTOM - TOP),
    })),
  );

  /** A smooth line through the points (Catmull-Rom as cubic Bézier curves). */
  const line = $derived.by(() => {
    if (!points.length) return '';
    let d = `M ${points[0]!.x} ${points[0]!.y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i - 1] ?? points[i]!;
      const p1 = points[i]!;
      const p2 = points[i + 1]!;
      const p3 = points[i + 2] ?? p2;
      const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
      const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
      d += ` C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p2.x} ${p2.y}`;
    }
    return d;
  });
  const width = $derived(hours.length * STEP);
  const area = $derived(points.length ? `${line} L ${points.at(-1)!.x} 40 L ${points[0]!.x} 40 Z` : '');
</script>

<div class="hourly" style:--n={hours.length} style:--chart={chart}>
  <div class="row times">
    {#each hours as h, i (h.time)}
      <span class:now={i === 0}>{i === 0 ? t.weatherWidget.now : clock(h.time).slice(0, 2)}</span>
    {/each}
  </div>
  <div class="row icons">
    {#each hours as h (h.time)}
      {@const d = describeWeather(h.code, h.isDay)}
      <span title={d.label}><WeatherIcon icon={d.icon} size={18} /></span>
    {/each}
  </div>
  <div class="curve">
    <svg viewBox="0 0 {width} 40" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="{id}-line" x1="0" x2="1" y1="0" y2="0">
          {#each hours as h, i (h.time)}
            <stop offset={hours.length > 1 ? i / (hours.length - 1) : 0} style:stop-color={tempColor(h.temperature)} />
          {/each}
        </linearGradient>
        <!-- Mask: white = visible. Not a display color. -->
        <linearGradient id="{id}-fade" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="white" stop-opacity="0.22" />
          <stop offset="1" stop-color="white" stop-opacity="0" />
        </linearGradient>
        <mask id="{id}-mask">
          <path d={area} fill="url(#{id}-fade)" />
        </mask>
      </defs>
      <rect x="0" y="0" width={width} height="40" fill="url(#{id}-line)" mask="url(#{id}-mask)" />
      <path d={line} fill="none" stroke="url(#{id}-line)" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke" />
    </svg>
    {#each hours as h, i (h.time)}
      <span class="temp" style:left="{((i + 0.5) / hours.length) * 100}%" style:top="{(points[i]!.y / 40) * 100}%">
        {Math.round(h.temperature)}°
      </span>
    {/each}
  </div>
  <div class="row rain">
    {#each hours as h (h.time)}
      <span title={t.weatherWidget.precipProb(h.precipProb)}>
        {#if h.precipProb >= 20}{h.precipProb}&nbsp;%{/if}
      </span>
    {/each}
  </div>
</div>

<style>
  .hourly {
    display: grid;
    gap: 2px;
  }
  .row {
    display: grid;
    grid-template-columns: repeat(var(--n), minmax(0, 1fr));
    justify-items: center;
  }
  .times {
    font-size: var(--fs-2xs);
    color: var(--text-muted);
    font-variant-numeric: tabular-nums;
  }
  .times .now {
    color: var(--text);
    font-weight: 600;
  }
  .icons {
    padding: 2px 0;
  }
  .curve {
    position: relative;
    height: calc(var(--chart) * 1px * var(--s));
  }
  .curve svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .temp {
    position: absolute;
    transform: translate(-50%, -125%);
    font-size: var(--fs-xs);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .rain {
    font-size: var(--fs-2xs);
    font-weight: 600;
    color: var(--wx-rain);
    min-height: 0.9rem;
    font-variant-numeric: tabular-nums;
  }
</style>
