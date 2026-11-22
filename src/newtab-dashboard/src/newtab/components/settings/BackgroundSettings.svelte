<script lang="ts">
  import { t } from '$lib/i18n';
  import { deleteBackgroundImage, saveBackgroundImage } from '$lib/background';
  import { PHOTO_CATEGORIES, PHOTO_PRESETS, photoThumbUrl, type PhotoCategory } from '$lib/photos';
  import { GRADIENT_PRESETS } from '$lib/settings';
  import { settings, toasts } from '$lib/state.svelte';
  import Upload from '@lucide/svelte/icons/upload';
  import Slider from './Slider.svelte';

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
      toasts.push(e instanceof Error ? e.message : t.backgroundSettings.saveFailed);
    }
  }

  function setPreset(preset: string) {
    settings.update((s) => (s.background = { kind: 'gradient', preset }));
    void deleteBackgroundImage();
  }

  function setPhoto(id: string) {
    settings.update((s) => (s.background = { kind: 'photo', id }));
  }

  const categories = Object.entries(PHOTO_CATEGORIES) as [PhotoCategory, string][];

  function applyUrl(event: SubmitEvent) {
    event.preventDefault();
    const url = urlInput.trim();
    if (!/^https:\/\//i.test(url)) {
      toasts.push(t.backgroundSettings.urlInvalid);
      return;
    }
    settings.update((s) => (s.background = { kind: 'url', url }));
  }
</script>

{#each categories as [category, label] (category)}
  <div class="field">
    <span>{label}</span>
    <div class="photos">
      {#each PHOTO_PRESETS.filter((p) => p.category === category) as photo (photo.id)}
        <button
          class="photo"
          class:active={bg.kind === 'photo' && bg.id === photo.id}
          title={photo.title}
          aria-label={photo.title}
          onclick={() => setPhoto(photo.id)}
        >
          <img src={photoThumbUrl(photo)} alt="" loading="lazy" />
        </button>
      {/each}
    </div>
  </div>
{/each}
<p class="credit">{t.backgroundSettings.photos}: <a href="https://unsplash.com" target="_blank" rel="noreferrer">Unsplash</a> (Unsplash License).</p>

<div class="field"><span>{t.backgroundSettings.gradients}</span></div>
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

<div class="field">
  <span>{t.backgroundSettings.ownImage}</span>
  <label class="btn small upload" class:active={bg.kind === 'image'}>
    <Upload size={14} />
    {t.backgroundSettings.chooseImage}
    <input type="file" accept="image/*" onchange={onFile} />
  </label>
</div>

<form class="field" onsubmit={applyUrl}>
  <span>{t.backgroundSettings.imageUrl}</span>
  <div class="row">
    <input class="input" type="url" placeholder="https://…" bind:value={urlInput} />
    <button class="btn">{t.backgroundSettings.apply}</button>
  </div>
</form>

<Slider
  label={t.backgroundSettings.dim}
  value={settings.value.backgroundDim}
  min={0}
  max={0.8}
  step={0.05}
  format={(v) => `${Math.round(v * 100)} %`}
  oninput={(v) => settings.update((s) => (s.backgroundDim = v))}
/>

<style>
  .photos {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.4rem;
  }
  .photo {
    padding: 0;
    border: 2px solid transparent;
    border-radius: 0.6rem;
    overflow: hidden;
    aspect-ratio: 16 / 10;
    cursor: pointer;
    background: var(--surface);
  }
  .photo img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .photo.active {
    border-color: var(--accent);
  }
  .credit {
    font-size: var(--fs-xs);
    color: var(--text-muted);
    margin: 0 0 0.9rem;
  }
  .credit a {
    color: inherit;
  }
  .presets {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-bottom: 0.9rem;
  }
  .preset {
    width: 3rem;
    height: 2rem;
    border-radius: 0.5rem;
    border: 2px solid transparent;
    cursor: pointer;
  }
  .preset.active {
    border-color: var(--accent);
  }
  .row {
    display: flex;
    gap: 0.5rem;
  }
  .upload {
    justify-self: start;
  }
  .upload.active {
    outline: 2px solid var(--accent);
    outline-offset: 1px;
  }
  .upload input {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
    pointer-events: none;
  }
</style>
