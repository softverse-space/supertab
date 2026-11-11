<script lang="ts">
  import { defaultSettings, type Appearance, type ThemeMode } from '$lib/settings';
  import { settings } from '$lib/state.svelte';

  type Key = keyof Appearance;
  const sliders: { key: Key; label: string; min: number; max: number; step: number; format: (v: number) => string }[] = [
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
