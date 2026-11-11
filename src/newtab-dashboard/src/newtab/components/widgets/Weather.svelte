<script lang="ts">
  import { intlLocale, t } from '$lib/i18n';
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import type { WeatherLocation } from '$lib/settings';
  import { settings, ui } from '$lib/state.svelte';
  import { describeWeather, getWeather, searchCity, type CityResult, type Weather } from '$lib/weather';
  import Panel from '../ui/Panel.svelte';
  import WeatherIcon from './WeatherIcon.svelte';

  let weather = $state<Weather | undefined>();
  let error = $state('');
  let editing = $state(false);
  let query = $state('');
  let results = $state<CityResult[]>([]);
  let searching = $state(false);

  const location = $derived(settings.value.weather);
  const now = $derived(weather ? describeWeather(weather.current.code, weather.current.isDay) : undefined);
  const dayName = new Intl.DateTimeFormat(intlLocale, { weekday: 'short' });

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
    editing = false;
    results = [];
    query = '';
  }

  function menu(event: MouseEvent) {
    ui.openMenu(event, [{ label: t.weatherWidget.changeCity, run: () => (editing = true) }]);
  }
</script>

<Panel title={t.widgets.weather}>
  {#snippet actions()}
    <button class="icon-btn" aria-label={t.weatherWidget.menu} onclick={menu}><Ellipsis size={18} /></button>
  {/snippet}

  {#if !location || editing}
    <form class="search" onsubmit={search}>
      <input class="input" placeholder={t.weatherWidget.cityPlaceholder} bind:value={query} />
      <button class="btn" disabled={searching}>{t.weatherWidget.search}</button>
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
  {:else if weather && now}
    <div class="current">
      <div>
        <div class="city">{location.name}</div>
        <div class="temp"><WeatherIcon icon={now.icon} size={36} />{Math.round(weather.current.temperature)}°</div>
        <div class="muted">{now.label}</div>
      </div>
      <dl>
        <dt>{t.weatherWidget.feelsLike}</dt>
        <dd>{Math.round(weather.current.feelsLike)} °C</dd>
        <dt>{t.weatherWidget.precipitation}</dt>
        <dd>{weather.current.precipitation.toFixed(1)} mm</dd>
        <dt>{t.weatherWidget.wind}</dt>
        <dd>{weather.current.wind.toFixed(1)} m/s</dd>
      </dl>
    </div>
    <div class="days">
      {#each weather.daily.slice(1) as day (day.date)}
        <div class="day">
          <span class="muted">{dayName.format(new Date(day.date))}</span>
          <WeatherIcon icon={describeWeather(day.code).icon} size={20} />
          <span>{Math.round(day.max)}° / {Math.round(day.min)}°</span>
        </div>
      {/each}
    </div>
    <p class="source">{t.weatherWidget.source}: Open-Meteo</p>
  {:else if error}
    <p class="muted">{error}</p>
  {:else}
    <p class="muted">{t.common.loading}</p>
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
  .current {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
  }
  .city {
    font-size: 1.15rem;
    font-weight: 600;
  }
  .temp {
    font-size: 2.6rem;
    font-weight: 300;
    letter-spacing: -0.02em;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  dl {
    display: grid;
    grid-template-columns: auto auto;
    gap: 4px 12px;
    margin: 0;
    font-size: 0.85rem;
    align-content: center;
  }
  dt {
    color: var(--text-muted);
  }
  dd {
    margin: 0;
    font-weight: 600;
  }
  .days {
    display: flex;
    gap: 8px;
    margin-top: 12px;
  }
  .day {
    flex: 1;
    display: grid;
    justify-items: center;
    gap: 4px;
    padding: 8px 6px;
    border-radius: 12px;
    background: var(--surface);
    font-size: 0.82rem;
  }
  .source {
    margin: 8px 0 0;
    font-size: 0.72rem;
    color: var(--text-muted);
  }
</style>
