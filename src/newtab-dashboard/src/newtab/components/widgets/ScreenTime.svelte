<script lang="ts">
  import { t } from '$lib/i18n';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import { untrack } from 'svelte';
  import {
    changePercent,
    clearScreenTime,
    dayOf,
    daysBefore,
    formatDuration,
    loadDays,
    summarize,
    UPDATED_MESSAGE,
    type DayStats,
    type Range,
  } from '$lib/screenTime';
  import { settings, ui } from '$lib/state.svelte';
  import Favicon from '../ui/Favicon.svelte';
  import Panel from '../ui/Panel.svelte';

  const TABS: chrome.permissions.Permissions = { permissions: ['tabs'] };
  const RANGES: { id: Range; label: string; previous: string }[] = [
    { id: 'today', label: t.screenTime.today, previous: t.screenTime.yesterday },
    { id: 'week', label: t.screenTime.days(7), previous: t.screenTime.previousDays(7) },
    { id: 'month', label: t.screenTime.days(30), previous: t.screenTime.previousDays(30) },
  ];
  /** Sites in the list. The rest is one row "Ostatné". */
  const TOP = 8;

  let granted = $state(true);
  let records = $state<DayStats[]>([]);
  let loaded = $state(false);
  let range = $state<Range>('today');
  let now = $state(new Date());
  let height = $state(0);

  const scale = $derived(settings.value.appearance.scale || 1);
  // The chart shows only when the panel is tall enough for the chart and a few sites.
  const showChart = $derived(height / scale > 250);
  const summary = $derived(summarize(records, range, now));
  const change = $derived(changePercent(summary.total, summary.previous));
  const previousLabel = $derived(RANGES.find((r) => r.id === range)?.previous ?? '');
  const maxColumn = $derived(Math.max(1, ...summary.columns.map((c) => c.seconds)));
  const rows = $derived.by(() => {
    const top = summary.sites.slice(0, TOP);
    const rest = summary.sites.slice(TOP).reduce((sum, s) => sum + s.seconds, 0);
    return { top, rest, max: Math.max(1, top[0]?.seconds ?? 0) };
  });

  // Does not read `now`: load() runs inside an $effect, and reading state it writes loops the effect.
  async function load() {
    const date = new Date();
    now = date;
    records = await loadDays(daysBefore(date, 59), dayOf(date));
    loaded = true;
  }

  $effect(() => {
    chrome.permissions.contains(TABS).then((ok) => (granted = ok));
    untrack(() => void load());
    const onMessage = (msg: { type?: string }) => {
      if (msg?.type === UPDATED_MESSAGE) void load();
    };
    const onVisible = () => document.visibilityState === 'visible' && void load();
    chrome.runtime.onMessage.addListener(onMessage);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      chrome.runtime.onMessage.removeListener(onMessage);
      document.removeEventListener('visibilitychange', onVisible);
    };
  });

  async function grant() {
    granted = await chrome.permissions.request(TABS);
  }

  async function clear() {
    if (!(await ui.ask(t.screenTime.clearConfirm, t.common.delete))) return;
    await clearScreenTime();
    await load();
  }

  function columnTitle(c: { label: string; seconds: number }): string {
    const when = range === 'today' ? `${c.label}:00` : c.label;
    return `${when}: ${formatDuration(c.seconds)}`;
  }

  /** Labels under the chart: not every column has one in the hour and month views. */
  function showLabel(i: number): boolean {
    if (range === 'week') return true;
    if (range === 'today') return i % 6 === 0;
    return i % 5 === 0 || i === summary.columns.length - 1;
  }
</script>

{#snippet actions()}
  <div class="ranges" role="tablist" aria-label={t.screenTime.period}>
    {#each RANGES as r (r.id)}
      <button role="tab" aria-selected={range === r.id} class:active={range === r.id} onclick={() => (range = r.id)}>
        {r.label}
      </button>
    {/each}
  </div>
  {#if granted}
    <button class="icon-btn" onclick={clear} title={t.screenTime.clear} aria-label={t.screenTime.clear}><Trash2 size={15} /></button>
  {/if}
{/snippet}

<Panel title={t.widgets.screenTime} {actions}>
  <div class="st" bind:clientHeight={height}>
    {#if !granted}
      <p class="muted">{t.screenTime.permission}</p>
      <button class="btn small" onclick={grant}>{t.recentlyClosed.allow}</button>
    {:else if loaded}
      <div class="head">
        <strong class="total">{formatDuration(summary.total)}</strong>
        {#if change !== undefined}
          <span class="change" class:up={change > 0} title={t.screenTime.comparedTitle(previousLabel)}>
            {t.screenTime.change(change, previousLabel)}
          </span>
        {/if}
      </div>

      {#if showChart}
        <div class="chart" class:dense={summary.columns.length > 7} aria-hidden="true">
          {#each summary.columns as c, i (i)}
            <div class="col" title={columnTitle(c)}>
              <div class="bar" class:current={c.current} style:height="{(c.seconds / maxColumn) * 100}%"></div>
              <span class="label">{showLabel(i) ? c.label : ''}</span>
            </div>
          {/each}
        </div>
      {/if}

      {#if rows.top.length}
        <ul>
          {#each rows.top as s (s.site)}
            <li>
              <a href="https://{s.site}" title={s.site}>
                <Favicon url="https://{s.site}" size={16} />
                <span class="site">{s.site}</span>
                <span class="time">{formatDuration(s.seconds)}</span>
                <span class="meter" style:width="{(s.seconds / rows.max) * 100}%"></span>
              </a>
            </li>
          {/each}
          {#if rows.rest > 0}
            <li class="rest">
              <span class="site">{t.screenTime.other} ({summary.sites.length - TOP})</span>
              <span class="time">{formatDuration(rows.rest)}</span>
            </li>
          {/if}
        </ul>
      {:else}
        <p class="muted">{t.screenTime.empty}</p>
      {/if}
    {/if}
  </div>
</Panel>

<style>
  .st {
    min-height: 100%;
    display: flex;
    flex-direction: column;
    gap: calc(10px * var(--s));
  }
  .ranges {
    display: flex;
    gap: 2px;
    padding: 2px;
    border-radius: 999px;
    background: var(--surface);
  }
  .ranges button {
    background: none;
    border: 0;
    color: var(--text-muted);
    font: inherit;
    font-size: var(--fs-xs);
    font-weight: 500;
    padding: calc(3px * var(--s)) calc(9px * var(--s));
    border-radius: 999px;
    cursor: pointer;
    white-space: nowrap;
  }
  .ranges button:hover {
    color: var(--text);
  }
  .ranges button.active {
    background: var(--surface-strong);
    color: var(--text);
  }
  .head {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 4px 10px;
  }
  .total {
    font-size: 1.6rem;
    font-weight: 600;
    letter-spacing: -0.01em;
    font-variant-numeric: tabular-nums;
  }
  .change {
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }
  .change.up {
    color: var(--text);
  }
  .chart {
    flex: none;
    height: calc(84px * var(--s));
    display: flex;
    align-items: stretch;
    gap: calc(4px * var(--s));
  }
  .chart.dense {
    gap: 2px;
  }
  .col {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    gap: 4px;
  }
  .bar {
    min-height: 2px;
    border-radius: calc(4px * var(--s)) calc(4px * var(--s)) 2px 2px;
    background: rgb(var(--accent-rgb) / 0.4);
    transition: height 0.3s ease-out;
  }
  .bar.current {
    background: var(--accent);
  }
  .label {
    height: 1em;
    font-size: var(--fs-2xs);
    line-height: 1;
    text-align: center;
    color: var(--text-muted);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    overflow: visible;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 2px;
  }
  li a,
  li.rest {
    position: relative;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: calc(5px * var(--s)) 8px;
    border-radius: 8px;
    color: inherit;
    text-decoration: none;
    font-size: 0.82rem;
    overflow: hidden;
  }
  li a:hover {
    background: var(--hover);
  }
  li.rest {
    color: var(--text-muted);
  }
  .site {
    flex: 1;
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .time {
    color: var(--text-muted);
    font-size: var(--fs-xs);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  /* A thin bar under each row: share of the longest site. */
  .meter {
    position: absolute;
    left: 8px;
    bottom: 1px;
    height: 2px;
    max-width: calc(100% - 16px);
    border-radius: 2px;
    background: rgb(var(--accent-rgb) / 0.55);
  }
  .muted {
    margin: 0;
    color: var(--text-muted);
    font-size: 0.85rem;
  }
</style>
