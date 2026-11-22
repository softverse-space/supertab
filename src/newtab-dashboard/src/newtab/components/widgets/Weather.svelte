<script lang="ts">
  import { intlLocale, t } from '$lib/i18n';
  import ArrowDown from '@lucide/svelte/icons/arrow-down';
  import ArrowUp from '@lucide/svelte/icons/arrow-up';
  import Droplets from '@lucide/svelte/icons/droplets';
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import Gauge from '@lucide/svelte/icons/gauge';
  import Navigation2 from '@lucide/svelte/icons/navigation-2';
  import Thermometer from '@lucide/svelte/icons/thermometer';
  import type { WeatherLocation } from '$lib/settings';
  import { settings, ui } from '$lib/state.svelte';
  import {
    compass,
    describeWeather,
    getWeather,
    kindColor,
    nowcast,
    searchCity,
    tempColor,
    weatherLayout,
    type CityResult,
    type Weather,
  } from '$lib/weather';
  import Panel from '../ui/Panel.svelte';
  import WeatherDays from './WeatherDays.svelte';
  import WeatherHourly from './WeatherHourly.svelte';
  import WeatherIcon from './WeatherIcon.svelte';
  import WeatherSun from './WeatherSun.svelte';

  let weather = $state<Weather | undefined>();
  let error = $state('');
  let editing = $state(false);
  let query = $state('');
  let results = $state<CityResult[]>([]);
  let searching = $state(false);
  let width = $state(0);
  let height = $state(0);

  const location = $derived(settings.value.weather);
  const now = $derived(weather ? describeWeather(weather.current.code, weather.current.isDay) : undefined);
  const today = $derived(weather?.daily[0]);
  const summary = $derived(weather ? nowcast(weather) : '');
  // The layout uses px at interface scale 1, so it does not change with the scale.
  const scale = $derived(settings.value.appearance.scale || 1);
  const layout = $derived(weatherLayout(width / scale, height / scale));
  const num = new Intl.NumberFormat(intlLocale, { maximumFractionDigits: 1 });

  $effect(() => {
    const loc = location ? ($state.snapshot(location) as WeatherLocation) : null;
    error = '';
    if (!loc) return;
    let cancelled = false;
    getWeather(loc).then(
      (w) => !cancelled && (weather = w),
      () => !cancelled && (error = t.weatherWidget.loadFailed),
    );
    return () => (cancelled = true);
  });

  async function search(event: SubmitEvent) {
    event.preventDefault();
    if (!query.trim()) return;
    searching = true;
    try {
      results = await searchCity(query.trim());
      if (!results.length) error = t.weatherWidget.cityNotFound;
      else error = '';
    } catch {
      error = t.weatherWidget.searchFailed;
    } finally {
      searching = false;
    }
  }

  function pick(city: CityResult) {
    settings.update((s) => (s.weather = { name: city.name, latitude: city.latitude, longitude: city.longitude }));
    cancelEdit();
  }

  function cancelEdit() {
    editing = false;
    results = [];
    query = '';
    error = '';
  }

  function menu(event: MouseEvent) {
    ui.openMenu(event, [{ label: t.weatherWidget.changeCity, run: () => (editing = true) }]);
  }
</script>

{#snippet stats(c: Weather['current'], chips: boolean)}
  <dl class:chips>
    <div title={t.weatherWidget.feelsLikeTitle}>
      <dt><Thermometer size={14} /><span class="lbl">{t.weatherWidget.feelsLike}</span></dt>
      <dd>{Math.round(c.feelsLike)}°</dd>
    </div>
    <div title={t.weatherWidget.windTitle(num.format(c.wind), num.format(c.gusts), compass(c.windDir))}>
      <dt>
        <span class="wind-dir" style:rotate="{c.windDir + 180}deg"><Navigation2 size={13} /></span><span class="lbl">{t.weatherWidget.wind}</span>
      </dt>
      <dd>{num.format(c.wind)} m/s {#if !chips}<span class="muted">{compass(c.windDir)}</span>{/if}</dd>
    </div>
    <div title={t.weatherWidget.humidityTitle}>
      <dt><Droplets size={14} /><span class="lbl">{t.weatherWidget.humidity}</span></dt>
      <dd>{Math.round(c.humidity)} %</dd>
    </div>
    <div title={t.weatherWidget.pressureTitle}>
      <dt><Gauge size={14} /><span class="lbl">{t.weatherWidget.pressure}</span></dt>
      <dd>{Math.round(c.pressure)} hPa</dd>
    </div>
  </dl>
{/snippet}

<Panel title={t.widgets.weather} glow={now ? kindColor(now.kind, weather?.current.isDay) : undefined}>
  {#snippet actions()}
    <button class="icon-btn" aria-label={t.weatherWidget.menu} onclick={menu}><Ellipsis size={18} /></button>
  {/snippet}

  {#if !location || editing}
    <form class="search" onsubmit={search}>
      <!-- svelte-ignore a11y_autofocus -->
      <input class="input" placeholder={t.weatherWidget.cityPlaceholder} bind:value={query} autofocus={editing} />
      <button class="btn" disabled={searching}>{t.weatherWidget.search}</button>
      {#if location}<button type="button" class="btn" onclick={cancelEdit}>{t.common.cancel}</button>{/if}
    </form>
    <ul class="results">
      {#each results as city (`${city.latitude},${city.longitude}`)}
        <li>
          <button class="result" onclick={() => pick(city)}>
            <strong>{city.name}</strong>
            <span class="muted">{[city.region, city.country].filter(Boolean).join(', ')}</span>
          </button>
        </li>
      {/each}
    </ul>
    {#if error}<p class="muted">{error}</p>{/if}
  {:else}
    <div class="wx" bind:clientWidth={width} bind:clientHeight={height}>
      {#if weather && now && today}
        {@const c = weather.current}
        {#if layout.compact}
          <div class="compact">
            <WeatherIcon icon={now.icon} size={30} animate label={now.label} />
            <span class="temp small">{Math.round(c.temperature)}°</span>
            <div class="lines">
              <strong>{location.name}</strong>
              <span class="muted">{now.label} · {Math.round(today.max)}° / {Math.round(today.min)}°</span>
            </div>
          </div>
        {:else}
          <div class="hero">
            <WeatherIcon icon={now.icon} size={46} animate label={now.label} />
            <span class="temp">{Math.round(c.temperature)}°</span>
            <div class="lines">
              <strong class="city">{location.name}</strong>
              <span>{now.label}</span>
              <span class="muted">
                <span class="arrow" style:color={tempColor(today.max)}><ArrowUp size={12} strokeWidth={2.5} /></span>{Math.round(
                  today.max,
                )}°
                <span class="arrow" style:color={tempColor(today.min)}><ArrowDown size={12} strokeWidth={2.5} /></span>{Math.round(
                  today.min,
                )}°
                · {summary}
              </span>
            </div>
            {#if layout.inlineStats}{@render stats(c, false)}{/if}
          </div>
          {#if layout.statsRow}{@render stats(c, true)}{/if}
          {#if layout.hours}<WeatherHourly hours={weather.hourly.slice(0, layout.hours)} chart={layout.chart} />{/if}
          {#if layout.days === 'tiles'}
            <WeatherDays mode="tiles" days={weather.daily.slice(1, 1 + layout.dayCount)} current={c.temperature} />
          {:else if layout.days === 'rows'}
            <WeatherDays mode="rows" days={weather.daily.slice(0, layout.dayCount)} current={c.temperature} row={layout.row} />
          {/if}
          {#if layout.sun && today.sunrise}<WeatherSun day={today} now={c.time} />{/if}
        {/if}
      {:else if error}
        <p class="muted">{error}</p>
      {:else}
        <p class="muted">{t.common.loading}</p>
      {/if}
    </div>
  {/if}
</Panel>

<style>
  .search {
    display: flex;
    gap: 8px;
  }
  .results {
    list-style: none;
    padding: 0;
    margin: 8px 0 0;
  }
  .result {
    width: 100%;
    display: flex;
    gap: 8px;
    align-items: baseline;
    background: none;
    border: 0;
    color: inherit;
    font: inherit;
    padding: 6px 8px;
    border-radius: 8px;
    cursor: pointer;
    text-align: left;
  }
  .result:hover {
    background: var(--hover);
  }
  .muted {
    color: var(--text-muted);
    font-size: 0.85rem;
  }
  .wx {
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: calc(8px * var(--s));
  }
  .wx > :global(*) {
    flex: none;
  }
  .hero,
  .compact {
    display: flex;
    align-items: center;
    gap: calc(10px * var(--s));
    min-height: calc(60px * var(--s));
    flex: none;
  }
  .compact {
    min-height: 0;
    height: 100%;
    gap: calc(8px * var(--s));
  }
  .temp {
    font-size: 2.9rem;
    font-weight: 300;
    letter-spacing: -0.04em;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }
  .temp.small {
    font-size: 1.9rem;
  }
  .lines {
    display: grid;
    min-width: 0;
    line-height: 1.3;
    font-size: 0.85rem;
    padding-left: calc(4px * var(--s));
  }
  .lines > * {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .city {
    font-size: 0.95rem;
  }
  .lines .muted {
    font-size: var(--fs-xs);
    font-variant-numeric: tabular-nums;
  }
  .arrow {
    display: inline-grid;
    vertical-align: -1px;
  }
  dl {
    margin: 0 0 0 auto;
    display: grid;
    grid-template-columns: repeat(2, auto);
    gap: 3px calc(14px * var(--s));
    font-size: 0.8rem;
    flex: none;
  }
  dl > div {
    display: flex;
    justify-content: space-between;
    gap: calc(10px * var(--s));
  }
  dt {
    display: flex;
    align-items: center;
    gap: 5px;
    color: var(--text-muted);
  }
  dd {
    margin: 0;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  dd .muted {
    font-size: var(--fs-xs);
    font-weight: 500;
  }
  .wind-dir {
    display: inline-grid;
  }
  dl.chips {
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    gap: calc(6px * var(--s));
    height: calc(30px * var(--s));
    overflow: hidden;
    flex: none;
  }
  dl.chips > div {
    align-items: center;
    gap: 6px;
    padding: 0 calc(10px * var(--s));
    height: calc(26px * var(--s));
    border-radius: 99px;
    background: var(--surface);
  }
  dl.chips .lbl {
    display: none;
  }
</style>
