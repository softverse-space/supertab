<script lang="ts">
  import { onDestroy } from 'svelte';
  import { formatDate } from '$lib/date';
  import { intlLocale, t } from '$lib/i18n';
  import { getHoliday } from '$lib/holidays';
  import { getNameDay } from '$lib/namedays';

  /**
   * Look of the clock for the header layout (ADR-0025). corner = stacked, left aligned.
   * inline = time and date side by side. bar = small, in one line with the search.
   * widget = fills its panel; the size follows the panel.
   */
  let { variant = 'corner' }: { variant?: 'corner' | 'inline' | 'bar' | 'widget' } = $props();

  let now = $state(new Date());
  const timer = setInterval(() => (now = new Date()), 1000);
  onDestroy(() => clearInterval(timer));

  const time = $derived(now.toLocaleTimeString(intlLocale, { hour: '2-digit', minute: '2-digit' }));
  const day = $derived(now.toDateString());
  const nameDay = $derived((void day, getNameDay(now)));
  const holiday = $derived((void day, getHoliday(now)));
</script>

<div class="clock {variant}">
  <div class="time">{time}</div>
  <div class="info">
    <div class="date">{formatDate(now)}</div>
    {#if nameDay || holiday}
      <div class="extra">
        {#if nameDay}<span>{t.clock.nameDay}: <strong>{nameDay}</strong></span>{/if}
        {#if holiday}<span class="holiday">{holiday}</span>{/if}
      </div>
    {/if}
  </div>
</div>

<style>
  .clock {
    color: var(--text-on-bg);
    text-shadow: var(--clock-shadow);
  }
  .time {
    font-size: clamp(2.75rem, 4.2vw, 4rem);
    font-weight: 250;
    line-height: 1;
    letter-spacing: -0.04em;
    font-variant-numeric: tabular-nums;
  }
  .date {
    margin-top: calc(6px * var(--s));
    font-size: 1rem;
    font-weight: 500;
    letter-spacing: 0.01em;
  }
  .date::first-letter {
    text-transform: uppercase;
  }
  .extra {
    margin-top: calc(4px * var(--s));
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
    font-size: 0.875rem;
    color: color-mix(in srgb, var(--text-on-bg) 82%, transparent);
  }
  .extra strong {
    font-weight: 600;
    color: var(--text-on-bg);
  }
  .holiday {
    padding: 1px 10px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--text-on-bg) 16%, transparent);
    backdrop-filter: blur(8px);
    color: var(--text-on-bg);
  }

  /* inline: time | date and name day, centered. */
  .inline {
    display: flex;
    align-items: center;
    gap: calc(18px * var(--s));
  }
  .inline .time {
    padding-right: calc(18px * var(--s));
    border-right: 1px solid color-mix(in srgb, var(--text-on-bg) 45%, transparent);
  }
  .inline .date {
    margin-top: 0;
  }

  /* bar: as high as the search field. */
  .bar {
    display: flex;
    align-items: center;
    gap: calc(10px * var(--s));
  }
  .bar .time {
    font-size: calc(36px * var(--s));
  }
  .bar .date {
    margin-top: 0;
    font-size: 0.82rem;
  }
  .bar .extra {
    margin-top: 1px;
    font-size: var(--fs-xs);
  }

  /* widget: the parent is a size container (ClockWidget.svelte). */
  .widget {
    text-align: center;
  }
  .widget .time {
    font-size: min(46cqh, 24cqw);
  }
  .widget .extra {
    justify-content: center;
  }
  /* A low panel (1 row): time and date side by side. */
  @container (max-height: 90px) {
    .widget {
      display: flex;
      align-items: center;
      gap: 12px;
      text-align: left;
    }
    .widget .time {
      font-size: min(62cqh, 14cqw);
    }
    .widget .date {
      margin-top: 0;
      font-size: 0.85rem;
    }
    .widget .extra {
      justify-content: flex-start;
      font-size: var(--fs-xs);
      margin-top: 1px;
    }
  }
</style>
