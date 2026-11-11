<script lang="ts">
  import { deleteBackgroundImage, saveBackgroundImage } from '$lib/background';
  import { GRADIENT_PRESETS } from '$lib/settings';
  import { settings, toasts } from '$lib/state.svelte';

  let urlInput = $state(settings.value.background.kind === 'url' ? settings.value.background.url : '');
  const bg = $derived(settings.value.background);

  async function onFile(event: Event) {
    const file = (event.currentTarget as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      await saveBackgroundImage(file);
      // Force a reload even when the kind was already "image".
      settings.update((s) => (s.background = { kind: 'gradient', preset: 'night' }));
      settings.update((s) => (s.background = { kind: 'image' }));
    } catch (e) {
      toasts.push(e instanceof Error ? e.message : 'Obrázok sa nepodarilo uložiť.');
    }
  }

  function setPreset(preset: string) {
    settings.update((s) => (s.background = { kind: 'gradient', preset }));
    void deleteBackgroundImage();
  }

  function applyUrl(event: SubmitEvent) {
    event.preventDefault();
    const url = urlInput.trim();
    if (!/^https:\/\//i.test(url)) {
      toasts.push('Zadajte URL obrázka, ktorá začína na https://');
      return;
    }
    settings.update((s) => (s.background = { kind: 'url', url }));
  }
</script>

<div class="presets">
  {#each Object.entries(GRADIENT_PRESETS) as [name, css] (name)}
    <button
      class="preset"
      class:active={bg.kind === 'gradient' && bg.preset === name}
      style:background={css}
      aria-label="Gradient {name}"
      onclick={() => setPreset(name)}
    ></button>
  {/each}
</div>

<label class="field">
  <span>Vlastný obrázok (uloží sa len v tomto prehliadači)</span>
  <input type="file" accept="image/*" onchange={onFile} />
</label>

<form class="field" onsubmit={applyUrl}>
  <span>URL obrázka</span>
  <div class="row">
    <input class="input" type="url" placeholder="https://…" bind:value={urlInput} />
    <button class="btn">Použiť</button>
  </div>
</form>

<label class="field">
  <span>Stmavenie pozadia: {Math.round(settings.value.backgroundDim * 100)} %</span>
  <input
    type="range"
    min="0"
    max="0.8"
    step="0.05"
    value={settings.value.backgroundDim}
    oninput={(e) => settings.update((s) => (s.backgroundDim = Number(e.currentTarget.value)))}
  />
</label>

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

<style>
  .presets {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 12px;
  }
  .preset {
    width: 48px;
    height: 32px;
    border-radius: 8px;
    border: 2px solid transparent;
    cursor: pointer;
  }
  .preset.active {
    border-color: var(--accent);
  }
  .row {
    display: flex;
    gap: 8px;
  }
</style>
