<script lang="ts">
  import { faviconUrl } from '$lib/favicon';
  import { hostname, hueFor } from '$lib/url';

  let { url }: { url: string } = $props();

  const hue = $derived(hueFor(hostname(url)));
</script>

<div class="thumb" style:--hue={hue}>
  <img class="fallback-icon" src={faviconUrl(url, 64)} alt="" loading="lazy" />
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
  .fallback-icon {
    width: 36px;
    height: 36px;
    filter: drop-shadow(0 2px 6px rgb(0 0 0 / 0.4));
  }
</style>
