<script lang="ts">
  import { t, intlLocale } from '$lib/i18n';
  import ChevronLeft from '@lucide/svelte/icons/chevron-left';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import {
    addMonths,
    calendarLayout,
    firstDayOfWeek,
    monthHolidays,
    monthName,
    monthTitle,
    monthWeeks,
    weekdayNames,
    type CalendarDay,
  } from '$lib/calendar';
  import type { CalendarView } from '$lib/settings';
  import { settings } from '$lib/state.svelte';
  import Panel from '../ui/Panel.svelte';

  const firstDay = firstDayOfWeek();
  const weekdays = weekdayNames(firstDay);
  const narrowWeekdays = weekdayNames(firstDay, intlLocale, 'narrow');
  const dayTitle = new Intl.DateTimeFormat(intlLocale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const holidayDate = new Intl.DateTimeFormat(intlLocale, { day: 'numeric', month: 'numeric' });

  const start = new Date();
  let today = $state(start);
  let year = $state(start.getFullYear());
  let month = $state(start.getMonth());
  let width = $state(0);
  let height = $state(0);

  const view = $derived<CalendarView>(settings.value.calendar.view);
  const scale = $derived(settings.value.appearance.scale || 1);
  const layout = $derived(calendarLayout(width / scale, height / scale));
  const weeks = $derived(monthWeeks(year, month, today, firstDay, true));
  const holidays = $derived(layout.holidayList ? monthHolidays(year, month) : []);
  const isCurrent = $derived(
    view === 'year' ? year === today.getFullYear() : year === today.getFullYear() && month === today.getMonth(),
  );
  const subtitle = $derived(view === 'year' ? String(year) : monthTitle(year, month));

  // The date changes at midnight while the tab stays open. Check when the tab becomes visible and every minute.
  $effect(() => {
    const refresh = () => {
      const now = new Date();
      if (now.toDateString() !== today.toDateString()) today = now;
    };
    const timer = setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  });

  function setView(v: CalendarView) {
    if (v !== view) settings.update((s) => (s.calendar.view = v));
  }

  function move(delta: number) {
    if (view === 'year') {
      year += delta;
      return;
    }
    ({ year, month } = addMonths(year, month, delta));
  }

  function goToday() {
    year = today.getFullYear();
    month = today.getMonth();
  }

  function openMonth(m: number) {
    month = m;
    setView('month');
  }

  function titleOf(d: CalendarDay): string {
    const text = dayTitle.format(d.date);
    return d.holiday ? `${text}\n${d.holiday}` : text;
  }
</script>

{#snippet actions()}
  <div class="tabs" role="tablist" aria-label={t.calendar.view}>
    <button role="tab" aria-selected={view === 'month'} class:active={view === 'month'} onclick={() => setView('month')}>
      {t.calendar.month}
    </button>
    <button role="tab" aria-selected={view === 'year'} class:active={view === 'year'} onclick={() => setView('year')}>
      {t.calendar.year}
    </button>
  </div>
  {#if !isCurrent}
    <button class="today-btn" onclick={goToday}>{t.calendar.today}</button>
  {/if}
  <button class="icon-btn" onclick={() => move(-1)} title={t.calendar.previous(view)} aria-label={t.calendar.previous(view)}>
    <ChevronLeft size={16} />
  </button>
  <button class="icon-btn" onclick={() => move(1)} title={t.calendar.next(view)} aria-label={t.calendar.next(view)}>
    <ChevronRight size={16} />
  </button>
{/snippet}

<Panel title={t.widgets.calendar} {subtitle} {actions}>
  <div class="cal" bind:clientWidth={width} bind:clientHeight={height}>
    {#if view === 'month'}
      <div class="month" class:numbers={layout.weekNumbers}>
        <div class="row head" aria-hidden="true">
          {#if layout.weekNumbers}<span class="wk">{t.calendar.week}</span>{/if}
          {#each weekdays as name, i (i)}
            <span class:weekend={weeks[0]!.days[i]!.weekend}>{name}</span>
          {/each}
        </div>
        {#each weeks as week (week.days[0]!.date.getTime())}
          <div class="row">
            {#if layout.weekNumbers}
              <span class="wk" title={t.calendar.weekTitle(week.number)}>{week.number}</span>
            {/if}
            {#each week.days as d (d.date.getTime())}
              <span
                class="day"
                class:out={!d.inMonth}
                class:weekend={d.weekend}
                class:holiday={!!d.holiday}
                class:today={d.today}
                title={titleOf(d)}
                aria-current={d.today ? 'date' : undefined}
              >
                <span class="num">{d.day}</span>
              </span>
            {/each}
          </div>
        {/each}
      </div>
      {#if holidays.length}
        <ul class="holidays">
          {#each holidays as h (h.date.getTime())}
            <li><span class="date">{holidayDate.format(h.date)}</span> {h.name}</li>
          {/each}
        </ul>
      {/if}
    {:else}
      <div class="year" style:--cols={layout.yearColumns}>
        {#each Array.from({ length: 12 }, (_, m) => m) as m (m)}
          {@const name = monthName(m)}
          <button
            class="mini"
            class:current={year === today.getFullYear() && m === today.getMonth()}
            onclick={() => openMonth(m)}
            title={t.calendar.openMonth(monthTitle(year, m))}
          >
            <span class="mini-title">{name}</span>
            <span class="mini-grid" aria-hidden="true">
              {#each narrowWeekdays as wd, i (i)}<span class="mini-wd">{wd}</span>{/each}
              {#each monthWeeks(year, m, today, firstDay, true) as week (week.days[0]!.date.getTime())}
                {#each week.days as d (d.date.getTime())}
                  <span class="mini-day" class:out={!d.inMonth} class:weekend={d.weekend} class:holiday={!!d.holiday && d.inMonth} class:today={d.today && d.inMonth}
                    >{d.inMonth ? d.day : ''}</span
                  >
                {/each}
              {/each}
            </span>
          </button>
        {/each}
      </div>
    {/if}
  </div>
</Panel>

<style>
  .cal {
    min-height: 100%;
    display: flex;
    flex-direction: column;
    gap: calc(8px * var(--s));
  }
  .tabs {
    display: flex;
    gap: 2px;
    padding: 2px;
    border-radius: 999px;
    background: var(--surface);
  }
  .tabs button,
  .today-btn {
    background: none;
    border: 0;
    color: var(--text-muted);
    font: inherit;
    font-size: 0.72rem;
    font-weight: 500;
    padding: calc(3px * var(--s)) calc(9px * var(--s));
    border-radius: 999px;
    cursor: pointer;
    white-space: nowrap;
  }
  .tabs button:hover,
  .today-btn:hover {
    color: var(--text);
  }
  .tabs button.active {
    background: var(--surface-strong);
    color: var(--text);
  }
  .today-btn {
    background: var(--surface);
  }

  /* Month view: the grid fills the panel. */
  .month {
    flex: 1;
    min-height: calc(180px * var(--s));
    display: grid;
    grid-template-rows: auto repeat(6, minmax(calc(22px * var(--s)), 1fr));
    font-variant-numeric: tabular-nums;
  }
  .row {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    align-items: center;
  }
  .numbers .row {
    grid-template-columns: calc(26px * var(--s)) repeat(7, 1fr);
  }
  .row.head span {
    text-align: center;
    font-size: 0.68rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
    padding-bottom: calc(4px * var(--s));
  }
  .wk {
    font-size: 0.66rem;
    color: var(--text-muted);
    opacity: 0.7;
    text-align: center;
  }
  .day {
    display: grid;
    place-items: center;
    height: 100%;
    font-size: 0.82rem;
  }
  .num {
    display: grid;
    place-items: center;
    width: calc(28px * var(--s));
    height: calc(28px * var(--s));
    max-height: 100%;
    aspect-ratio: 1;
    border-radius: 50%;
    position: relative;
  }
  .weekend {
    color: var(--text-muted);
  }
  .day.out .num {
    opacity: 0.35;
  }
  .day.holiday .num {
    color: var(--accent);
    font-weight: 600;
  }
  .day.holiday .num::after {
    content: '';
    position: absolute;
    bottom: calc(2px * var(--s));
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: var(--accent);
  }
  .day.today .num {
    background: var(--accent);
    color: var(--accent-contrast);
    font-weight: 700;
    opacity: 1;
  }
  .day.today.holiday .num::after {
    background: var(--accent-contrast);
  }

  .holidays {
    list-style: none;
    margin: 0;
    padding: calc(6px * var(--s)) 0 0;
    border-top: 1px solid var(--card-border);
    display: grid;
    gap: 2px;
    font-size: 0.75rem;
  }
  .holidays .date {
    display: inline-block;
    min-width: 3.2em;
    color: var(--accent);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  /* Year view: 12 small months, the number of columns depends on the width. */
  .year {
    display: grid;
    grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
    gap: calc(10px * var(--s)) calc(12px * var(--s));
    font-variant-numeric: tabular-nums;
  }
  .mini {
    background: none;
    border: 0;
    color: inherit;
    font: inherit;
    text-align: left;
    padding: calc(6px * var(--s));
    border-radius: 10px;
    cursor: pointer;
    min-width: 0;
  }
  .mini:hover {
    background: var(--hover);
  }
  .mini.current {
    background: var(--surface);
  }
  .mini-title {
    display: block;
    font-size: 0.74rem;
    font-weight: 600;
    text-transform: capitalize;
    margin: 0 0 calc(4px * var(--s)) calc(2px * var(--s));
  }
  .mini.current .mini-title {
    color: var(--accent);
  }
  .mini-grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    row-gap: 1px;
    font-size: 0.6rem;
    text-align: center;
  }
  .mini-wd {
    color: var(--text-muted);
    font-weight: 600;
    opacity: 0.8;
  }
  .mini-day {
    line-height: 1.7;
    border-radius: 50%;
  }
  .mini-day.holiday {
    color: var(--accent);
    font-weight: 600;
  }
  .mini-day.today {
    background: var(--accent);
    color: var(--accent-contrast);
    font-weight: 700;
  }
</style>
