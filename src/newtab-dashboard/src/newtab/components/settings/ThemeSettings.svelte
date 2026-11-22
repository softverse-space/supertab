<script lang="ts">
  import { t } from '$lib/i18n';
  import type { ThemeMode } from '$lib/settings';
  import { settings } from '$lib/state.svelte';
  import { ACCENT_PRESETS } from '$lib/colors';
  import Wand from '@lucide/svelte/icons/wand-sparkles';
  import Slider from './Slider.svelte';

  const THEMES: { value: ThemeMode; label: string }[] = [
    { value: 'system', label: t.appearance.themeSystem },
    { value: 'light', label: t.appearance.themeLight },
    { value: 'dark', label: t.appearance.themeDark },
  ];
</script>

<div class="field">
  <span>{t.appearance.theme}</span>
  <div class="segmented" role="radiogroup" aria-label={t.appearance.theme}>
    {#each THEMES as mode (mode.value)}
      <button
        role="radio"
        aria-checked={settings.value.theme === mode.value}
        class:active={settings.value.theme === mode.value}
        onclick={() => settings.update((s) => (s.theme = mode.value))}>{mode.label}</button
      >
    {/each}
  </div>
</div>

<div class="field">
  <span>{t.appearance.color}</span>
  <div class="swatches" role="radiogroup" aria-label={t.appearance.color}>
    <button
      role="radio"
      class="swatch auto"
      aria-checked={settings.value.appearance.accent === 'auto'}
      class:active={settings.value.appearance.accent === 'auto'}
      title={t.appearance.colorAuto}
      aria-label={t.appearance.colorAuto}
      onclick={() => settings.update((s) => (s.appearance.accent = 'auto'))}><Wand size={16} /></button
    >
    <button
      role="radio"
      class="swatch"
      style:--c="hsl(0 0% 55%)"
      aria-checked={settings.value.appearance.accent === 'neutral'}
      class:active={settings.value.appearance.accent === 'neutral'}
      title={t.appearance.colorNeutral}
      aria-label={t.appearance.colorNeutral}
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

<Slider
  label={t.appearance.scale}
  value={settings.value.appearance.scale}
  min={0.8}
  max={1.15}
  step={0.05}
  format={(v) => `${Math.round(v * 100)} %`}
  oninput={(v) => settings.update((s) => (s.appearance.scale = v))}
/>

<style>
  .swatches {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }
  .swatch {
    width: 1.75rem;
    height: 1.75rem;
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
    color: var(--on-media);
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
    padding: 0.4rem 0.65rem;
    border-radius: 999px;
    cursor: pointer;
  }
  .segmented button.active {
    background: var(--panel-solid);
    color: var(--text);
    box-shadow: 0 1px 4px rgb(0 0 0 / 0.15);
  }
</style>
