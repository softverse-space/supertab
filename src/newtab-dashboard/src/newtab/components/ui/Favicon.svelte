<script lang="ts">
  import { faviconUrl } from '$lib/favicon';
  import { hostname, hueFor } from '$lib/url';

  /**
   * Favicon from the Chrome favicon cache. When Chrome cannot give it (the request fails),
   * a colored tile with the first letter of the domain shows instead of a broken image.
   */
  let { url, size = 16 }: { url: string; size?: number } = $props();

  let failed = $state(false);
  const host = $derived(hostname(url));
  const letter = $derived((host.replace(/^www\./, '')[0] ?? '?').toUpperCase());

  $effect(() => {
    void url;
    failed = false;
  });
</script>

{#if failed || !url}
  <span
    class="letter"
    style:width="{size}px"
    style:height="{size}px"
    style:font-size="{Math.round(size * 0.58)}px"
    style:--hue={hueFor(host)}
    aria-hidden="true">{letter}</span
  >
{:else}
  <img
    src={faviconUrl(url, size <= 16 ? 32 : 64)}
    alt=""
    width={size}
    height={size}
    loading="lazy"
    onerror={() => (failed = true)}
    onload={(e) => (e.currentTarget as HTMLImageElement).naturalWidth === 0 && (failed = true)}
  />
{/if}

<style>
  img {
    display: block;
    flex: none;
  }
  .letter {
    display: inline-grid;
    place-items: center;
    flex: none;
    border-radius: 28%;
    background: hsl(var(--hue) 45% 45%);
    color: var(--on-media);
    font-weight: 600;
    line-height: 1;
  }
</style>
