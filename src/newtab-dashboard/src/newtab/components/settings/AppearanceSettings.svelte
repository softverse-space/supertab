<script lang="ts">
  import { defaultSettings, type Appearance, type ThemeMode } from '$lib/settings';
  import { settings } from '$lib/state.svelte';
  import { ACCENT_PRESETS } from '$lib/colors';
  import Wand from '@lucide/svelte/icons/wand-sparkles';

  type Key = Exclude<keyof Appearance, 'accent'>;
  const sliders: { key: Key; label: string; min: number; max: number; step: number; format: (v: number) => string }[] = [
    { key: 'scale', label: 'Veľkosť rozhrania', min: 0.8, max: 1.15, step: 0.05, format: (v) => `${Math.round(v * 100)} %` },
    { key: 'panelOpacity', label: 'Sýtosť panelov', min: 0, max: 0.9, step: 0.05, format: (v) => `${Math.round(v * 100)} %` },
    { key: 'shadow', label: 'Tieň', min: 0, max: 1, step: 0.05, format: (v) => `${Math.round(v * 100)} %` },
    { key: 'panelRadius', label: 'Zaoblenie panelov', min: 0, max: 32, step: 1, format: (v) => `${v} px` },
    { key: 'tileRadius', label: 'Zaoblenie kariet', min: 0, max: 28, step: 1, format: (v) => `${v} px` },
  ];

  const THEMES: { value: ThemeMode; label: string }[] = [
    { value: 'system', label: 'Podľa systému' },
    { value: 'light', label: 'Svetlý' },
    { value: 'dark', label: 'Tmavý' },
  ];

  function set(key: Key, value: number) {
    settings.update((s) => (s.appearance[key] = value));
  }

  function reset() {
    const d = defaultSettings();
    settings.update((s) => {
      s.appearance = d.appearance;
      s.glassBlur = d.glassBlur;
    });
  }
</script>

<div class="field">
  <span>Režim</span>
  <div class="segmented" role="radiogroup" aria-label="Režim">
    {#each THEMES as t (t.value)}
      <button
        role="radio"
        aria-checked={settings.value.theme === t.value}
        class:active={settings.value.theme === t.value}
        onclick={() => settings.update((s) => (s.theme = t.value))}>{t.label}</button
      >
    {/each}
  </div>
</div>

<div class="field">
  <span>Farba</span>
  <div class="swatches" role="radiogroup" aria-label="Farba">
    <button
      role="radio"
      class="swatch auto"
      aria-checked={settings.value.appearance.accent === 'auto'}
      class:active={settings.value.appearance.accent === 'auto'}
      title="Podľa pozadia"
      aria-label="Podľa pozadia"
      onclick={() => settings.update((s) => (s.appearance.accent = 'auto'))}><Wand size={16} /></button
    >
    <button
      role="radio"
      class="swatch"
      style:--c="hsl(0 0% 55%)"
      aria-checked={settings.value.appearance.accent === 'neutral'}
      class:active={settings.value.appearance.accent === 'neutral'}
      title="Neutrálna"
      aria-label="Neutrálna"
      onclick={() => settings.update((s) => (s.appearance.accent = 'neutral'))}
    ></button>
    {#each ACCENT_PRESETS as p (p.id)}
      <button
        role="radio"
        class="swatch"
        style:--c="hsl({p.hs.h} {p.hs.s}% 52%)"
        aria-checked={settings.value.appearance.accent === p.id}
        class:active={settings.value.appearance.accent === p.id}
        title={p.label}
        aria-label={p.label}
        onclick={() => settings.update((s) => (s.appearance.accent = p.id))}
      ></button>
    {/each}
  </div>
</div>

<label class="field">
  <span>Rozmazanie panelov: {settings.value.glassBlur} px</span>
  <input
    type="range"
    min="0"
    max="48"
    step="2"
    value={settings.value.glassBlur}
    oninput={(e) => settings.update((s) => (s.glassBlur = Number(e.currentTarget.value)))}
  />
</label>

{#each sliders as s (s.key)}
  <label class="field">
    <span>{s.label}: {s.format(settings.value.appearance[s.key])}</span>
    <input
      type="range"
      min={s.min}
      max={s.max}
      step={s.step}
      value={settings.value.appearance[s.key]}
      oninput={(e) => set(s.key, Number(e.currentTarget.value))}
    />
  </label>
{/each}

<button class="btn small" onclick={reset}>Obnoviť predvolený vzhľad</button>

<style>
  .swatches {
    display: flex;
    flex-wrap: wrap;
    gap: 7px;
  }
  .swatch {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 0;
    padding: 0;
    cursor: pointer;
    background: var(--c);
    box-shadow:
      inset 0 0 0 1px rgb(0 0 0 / 0.12),
      0 0 0 2px transparent;
    transition: box-shadow 0.15s;
    display: grid;
    place-items: center;
  }
  .swatch.auto {
    background: conic-gradient(from 90deg, #f28b82, #fbbc04, #81c995, #8ab4f8, #c58af9, #f28b82);
    color: #fff;
  }
  .swatch.active {
    box-shadow:
      0 0 0 2px var(--panel-solid),
      0 0 0 4px var(--accent);
  }
  .segmented {
    display: flex;
    gap: 2px;
    padding: 3px;
    border-radius: 999px;
    background: var(--surface-strong);
  }
  .segmented button {
    flex: 1;
    border: 0;
    background: none;
    color: var(--text-muted);
    font: inherit;
    font-size: 0.82rem;
    padding: 6px 10px;
    border-radius: 999px;
    cursor: pointer;
  }
  .segmented button.active {
    background: var(--panel-solid);
    color: var(--text);
    box-shadow: 0 1px 4px rgb(0 0 0 / 0.15);
  }
</style>
