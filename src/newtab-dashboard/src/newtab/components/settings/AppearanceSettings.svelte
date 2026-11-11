<script lang="ts">
  import { defaultSettings, type Appearance } from '$lib/settings';
  import { settings } from '$lib/state.svelte';

  type Key = keyof Appearance;
  const sliders: { key: Key; label: string; min: number; max: number; step: number; format: (v: number) => string }[] = [
    { key: 'panelOpacity', label: 'Sýtosť panelov', min: 0, max: 0.9, step: 0.05, format: (v) => `${Math.round(v * 100)} %` },
    { key: 'shadow', label: 'Tieň', min: 0, max: 1, step: 0.05, format: (v) => `${Math.round(v * 100)} %` },
    { key: 'panelRadius', label: 'Zaoblenie panelov', min: 0, max: 32, step: 1, format: (v) => `${v} px` },
    { key: 'tileRadius', label: 'Zaoblenie kariet', min: 0, max: 28, step: 1, format: (v) => `${v} px` },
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
