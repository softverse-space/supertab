<script lang="ts">
  import { faviconUrl } from '$lib/favicon';
  import { getPreview, requestOgPreview } from '$lib/previews';
  import { previews, settings } from '$lib/state.svelte';
  import { hostname, hueFor, urlKey } from '$lib/url';

  let { url }: { url: string } = $props();

  const hue = $derived(hueFor(hostname(url)));
  let src = $state<string | undefined>();
  let loaded = $state(false);

  $effect(() => {
    void previews.all;
    void previews.byUrl[urlKey(url)];
    const enabled = settings.value.previews.enabled;
    let objectUrl: string | undefined;
    let cancelled = false;
    src = undefined;
    loaded = false;
    if (enabled) {
      getPreview(url).then(
        (record) => {
          if (cancelled) return;
          if (!record) {
            requestOgPreview(url); // The service worker answers with "preview-updated".
            return;
          }
          objectUrl = URL.createObjectURL(record.blob);
          src = objectUrl;
        },
        () => undefined,
      );
    }
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  });
</script>

<div class="thumb" style:--hue={hue}>
  {#if src}
    <img class="shot" class:loaded {src} alt="" onload={() => (loaded = true)} />
  {:else}
    <span class="app-icon"><img src={faviconUrl(url, 64)} alt="" loading="lazy" /></span>
  {/if}
</div>

<style>
  .thumb {
    position: relative;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    display: grid;
    place-items: center;
    background:
      radial-gradient(circle at 50% 50%, hsl(var(--hue) 40% 50% / 0.18), transparent 65%),
      var(--surface);
  }
  .shot {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top;
    opacity: 0;
    transition: opacity 0.2s ease-out;
  }
  .shot.loaded {
    opacity: 1;
  }
  .app-icon {
    width: 56px;
    height: 56px;
    border-radius: 16px;
    display: grid;
    place-items: center;
    background: var(--card-label-bg);
    box-shadow:
      inset 0 0 0 1px var(--card-border),
      var(--card-shadow);
  }
  .app-icon img {
    /* Chrome often has only a small favicon. 32 px keeps it sharp enough. */
    width: 32px;
    height: 32px;
  }
</style>
