<script lang="ts">
  import { faviconUrl } from '$lib/favicon';
  import { getPreview } from '$lib/previews';
  import { previews, settings } from '$lib/state.svelte';
  import { hostname, hueFor } from '$lib/url';

  let { url }: { url: string } = $props();

  const hue = $derived(hueFor(hostname(url)));
  let src = $state<string | undefined>();

  $effect(() => {
    void previews.version;
    const enabled = settings.value.previews.enabled;
    let objectUrl: string | undefined;
    let cancelled = false;
    src = undefined;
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
    <img class="shot" {src} alt="" />
  {:else}
    <img class="fallback-icon" src={faviconUrl(url, 64)} alt="" loading="lazy" />
  {/if}
</div>

<style>
  .thumb {
    position: relative;
    aspect-ratio: 16 / 10;
    border-radius: 10px;
    overflow: hidden;
    display: grid;
    place-items: center;
    background: linear-gradient(145deg, hsl(var(--hue) 35% 32%), hsl(var(--hue) 40% 18%));
    border: 1px solid var(--glass-border);
  }
  .shot {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top;
  }
  .fallback-icon {
    width: 36px;
    height: 36px;
    filter: drop-shadow(0 2px 6px rgb(0 0 0 / 0.4));
  }
</style>
