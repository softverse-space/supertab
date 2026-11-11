<script lang="ts">
  import { onDestroy } from 'svelte';
  import { formatDate } from '$lib/date';
  import { getNameDay } from '$lib/namedays';

  let now = $state(new Date());
  const timer = setInterval(() => (now = new Date()), 1000);
  onDestroy(() => clearInterval(timer));

  const time = $derived(now.toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' }));
  const nameDay = $derived(getNameDay(now));
</script>

<div class="clock">
  <div class="time">{time}</div>
  <div class="date">{formatDate(now)}</div>
  {#if nameDay}
    <div class="nameday">Meniny má: {nameDay}</div>
  {/if}
</div>

<style>
  .clock {
    text-align: center;
  }
  .time {
    font-size: 4rem;
    font-weight: 600;
    line-height: 1;
  }
  .date,
  .nameday {
    color: var(--text-muted);
    margin-top: 6px;
  }
</style>
