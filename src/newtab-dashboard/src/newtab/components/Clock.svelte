<script lang="ts">
  import { onDestroy } from 'svelte';
  import { formatDate } from '$lib/date';
  import { getHoliday } from '$lib/holidays';
  import { getNameDay } from '$lib/namedays';

  let now = $state(new Date());
  const timer = setInterval(() => (now = new Date()), 1000);
  onDestroy(() => clearInterval(timer));

  const time = $derived(now.toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' }));
  const day = $derived(now.toDateString());
  const nameDay = $derived((void day, getNameDay(now)));
  const holiday = $derived((void day, getHoliday(now)));
</script>

<div class="clock">
  <div class="time">{time}</div>
  <div class="date">{formatDate(now)}</div>
  <div class="extra">
    {#if nameDay}<span>Meniny: <strong>{nameDay}</strong></span>{/if}
    {#if holiday}<span class="holiday">{holiday}</span>{/if}
  </div>
</div>

<style>
  .clock {
    text-align: center;
    text-shadow: 0 2px 12px rgb(0 0 0 / 0.4);
  }
  .time {
    font-size: clamp(3rem, 8vw, 5rem);
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.02em;
  }
  .date {
    margin-top: 6px;
    font-size: 1.1rem;
  }
  .date::first-letter {
    text-transform: uppercase;
  }
  .extra {
    margin-top: 4px;
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 4px 16px;
    color: var(--text-muted);
  }
  .holiday {
    color: var(--accent);
  }
</style>
