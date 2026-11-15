<script lang="ts">
  import { t } from '$lib/i18n';
  import type { Appearance } from '$lib/settings';
  import { settings } from '$lib/state.svelte';
  import Slider from './Slider.svelte';

  type Key = Exclude<keyof Appearance, 'accent' | 'scale'>;
  const percent = (v: number) => `${Math.round(v * 100)} %`;
  const px = (v: number) => `${v} px`;
  const sliders: { key: Key; label: string; min: number; max: number; step: number; format: (v: number) => string }[] = [
    { key: 'panelOpacity', label: t.appearance.panelOpacity, min: 0, max: 0.9, step: 0.05, format: percent },
    { key: 'shadow', label: t.appearance.shadow, min: 0, max: 1, step: 0.05, format: percent },
    { key: 'panelRadius', label: t.appearance.panelRadius, min: 0, max: 32, step: 1, format: px },
    { key: 'tileRadius', label: t.appearance.tileRadius, min: 0, max: 28, step: 1, format: px },
  ];
</script>

<Slider
  label={t.appearance.blur}
  value={settings.value.glassBlur}
  min={0}
  max={48}
  step={2}
  format={px}
  oninput={(v) => settings.update((s) => (s.glassBlur = v))}
/>

{#each sliders as s (s.key)}
  <Slider
    label={s.label}
    value={settings.value.appearance[s.key]}
    min={s.min}
    max={s.max}
    step={s.step}
    format={s.format}
    oninput={(v) => settings.update((st) => (st.appearance[s.key] = v))}
  />
{/each}
