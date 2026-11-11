<script lang="ts">
  import { onDestroy } from 'svelte';
  import { formatDate } from '$lib/date';
  import { intlLocale, t } from '$lib/i18n';
  import { getHoliday } from '$lib/holidays';
  import { getNameDay } from '$lib/namedays';

  let now = $state(new Date());
  const timer = setInterval(() => (now = new Date()), 1000);
  onDestroy(() => clearInterval(timer));

  const time = $derived(now.toLocaleTimeString(intlLocale, { hour: '2-digit', minute: '2-digit' }));
  const day = $derived(now.toDateString());
  const nameDay = $derived((void day, getNameDay(now)));
  const holiday = $derived((void day, getHoliday(now)));
</script>

<div class="clock">
  <div class="time">{time}</div>
  <div class="date">{formatDate(now)}</div>
  <div class="extra">
    {#if nameDay}<span>{t.clock.nameDay}: <strong>{nameDay}</strong></span>{/if}
    {#if holiday}<span class="holiday">{holiday}</span>{/if}
  </div>
</div>

<style>
  .clock {
    text-align: center;
    color: var(--text-on-bg);
    text-shadow: var(--clock-shadow);
  }
  .time {
    font-size: clamp(3rem, 7vw, 5.25rem);
    font-weight: 250;
    line-height: 1;
    letter-spacing: -0.04em;
    font-variant-numeric: tabular-nums;
  }
  .date {
    margin-top: 6px;
    font-size: 1.05rem;
    font-weight: 500;
    letter-spacing: 0.01em;
  }
  .date::first-letter {
    text-transform: uppercase;
  }
  .extra {
    margin-top: 6px;
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 4px 16px;
    font-size: 0.875rem;
    color: rgb(255 255 255 / 0.82);
  }
  .extra strong {
    font-weight: 600;
    color: #fff;
  }
  .holiday {
    padding: 1px 10px;
    border-radius: 999px;
    background: rgb(255 255 255 / 0.16);
    backdrop-filter: blur(8px);
    color: #fff;
  }
</style>
