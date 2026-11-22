<script lang="ts">
  import { intlLocale, t } from '$lib/i18n';
  import { describeWeather, tempColor, type WeatherDay } from '$lib/weather';
  import WeatherIcon from './WeatherIcon.svelte';

  let {
    days,
    mode,
    current,
    row = 26,
  }: {
    /** Today first. */
    days: WeatherDay[];
    mode: 'tiles' | 'rows';
    /** Current temperature: a dot on the bar of today. */
    current: number;
    /** Height of one row in px at interface scale 1. */
    row?: number;
  } = $props();

  const weekday = new Intl.DateTimeFormat(intlLocale, { weekday: 'short' });
  function dayName(date: string, i: number): string {
    if (i === 0) return t.weatherWidget.today;
    const name = weekday.format(new Date(`${date}T12:00`));
    return name.charAt(0).toUpperCase() + name.slice(1);
  }

  /** The bars of all days share one scale, so the days can be compared. */
  const scale = $derived.by(() => {
    const lo = Math.min(...days.map((d) => d.min), current);
    const hi = Math.max(...days.map((d) => d.max), current);
    return { lo, span: Math.max(hi - lo, 1) };
  });
  const pos = (t: number) => ((t - scale.lo) / scale.span) * 100;
</script>

{#if mode === 'tiles'}
  <div class="tiles" style:--n={days.length}>
    {#each days as day, i (day.date)}
      {@const d = describeWeather(day.code)}
      <div class="tile" title={d.label}>
        <WeatherIcon icon={d.icon} size={22} />
        <div class="tx">
          <span class="muted">
            {dayName(day.date, i + 1)}
            {#if day.precipProb >= 30}<span class="prob">{day.precipProb}&nbsp;%</span>{/if}
          </span>
          <span class="range"><strong>{Math.round(day.max)}°</strong> <span class="muted">{Math.round(day.min)}°</span></span>
        </div>
      </div>
    {/each}
  </div>
{:else}
  <ul class="rows" style:--row={row}>
    {#each days as day, i (day.date)}
      {@const d = describeWeather(day.code)}
      <li title={d.label}>
        <span class="name" class:today={i === 0}>{dayName(day.date, i)}</span>
        <WeatherIcon icon={d.icon} size={18} />
        <span class="prob">{day.precipProb >= 20 ? `${day.precipProb} %` : ''}</span>
        <span class="t muted">{Math.round(day.min)}°</span>
        <span class="track">
          <span
            class="bar"
            style:left="{pos(day.min)}%"
            style:right="{100 - pos(day.max)}%"
            style:background="linear-gradient(90deg, {tempColor(day.min)}, {tempColor(day.max)})"
          ></span>
          {#if i === 0}<span class="dot" style:left="{pos(current)}%"></span>{/if}
        </span>
        <span class="t">{Math.round(day.max)}°</span>
      </li>
    {/each}
  </ul>
{/if}

<style>
  .muted {
    color: var(--text-muted);
  }
  .tiles {
    display: grid;
    grid-template-columns: repeat(var(--n), minmax(0, 1fr));
    gap: calc(6px * var(--s));
  }
  .tile {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: calc(8px * var(--s));
    padding: calc(6px * var(--s)) calc(8px * var(--s));
    border-radius: calc(12px * var(--s));
    background: var(--surface);
    font-size: 0.8rem;
  }
  .range {
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .tx {
    display: grid;
    line-height: 1.25;
    min-width: 0;
    white-space: nowrap;
  }
  .tile .prob {
    font-size: var(--fs-2xs);
    margin-left: 2px;
  }
  .prob {
    color: var(--wx-rain);
    font-weight: 600;
    font-size: var(--fs-xs);
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
  .rows {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
  }
  li {
    display: grid;
    grid-template-columns: 2.6rem auto 2.6rem 2rem minmax(2rem, 1fr) 2rem;
    align-items: center;
    gap: calc(8px * var(--s));
    height: calc(var(--row) * 1px * var(--s));
    font-size: 0.82rem;
    font-variant-numeric: tabular-nums;
  }
  li + li {
    border-top: 1px solid var(--card-border);
  }
  .name.today {
    font-weight: 600;
  }
  .t {
    text-align: right;
  }
  .t:last-child {
    text-align: left;
    font-weight: 600;
  }
  .track {
    position: relative;
    height: 5px;
    border-radius: 99px;
    background: var(--surface-strong);
  }
  .bar {
    position: absolute;
    top: 0;
    bottom: 0;
    border-radius: inherit;
    min-width: 5px;
  }
  .dot {
    position: absolute;
    top: 50%;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--text);
    border: 2px solid var(--panel-solid);
    transform: translate(-50%, -50%);
  }
</style>
