<script lang="ts">
  import { faviconUrl } from '$lib/favicon';
  import { getPreview } from '$lib/previews';
  import { previews, settings } from '$lib/state.svelte';
  import { hostname, hueFor } from '$lib/url';

  let { url }: { url: string } = $props();

  const hue = $derived(hueFor(hostname(url)));
  let src = $state<string | undefined>();
  let loaded = $state(false);

  $effect(() => {
    void previews.version;
    const enabled = settings.value.previews.enabled;
    let objectUrl: string | undefined;
    let cancelled = false;
    src = undefined;
    loaded = false;
    if (enabled) {
      getPreview(url).then(
        (record) => {
          if (cancelled || !record) return;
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
    <img class="fallback-icon" src={faviconUrl(url, 64)} alt="" loading="lazy" />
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
      radial-gradient(circle at 50% 45%, hsl(var(--hue) 35% 45% / 0.35), transparent 70%),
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
  .fallback-icon {
    width: 40px;
    height: 40px;
    filter: drop-shadow(0 4px 10px rgb(0 0 0 / 0.35));
  }
</style>
