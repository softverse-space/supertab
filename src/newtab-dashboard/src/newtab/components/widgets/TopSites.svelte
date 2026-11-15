<script lang="ts">
  import { t } from '$lib/i18n';
  import Favicon from '../ui/Favicon.svelte';
  import { settings } from '$lib/state.svelte';
  import { hostname } from '$lib/url';
  import Panel from '../ui/Panel.svelte';

  let sites = $state<chrome.topSites.MostVisitedURL[]>([]);

  $effect(() => {
    chrome.topSites.get().then((s) => (sites = s));
  });

  const visible = $derived(sites.slice(0, settings.value.topSites.limit));
</script>

<!-- Compact shortcuts: a centered row of icons without a header. The name is in the tooltip. -->
<Panel title={t.widgets.topSites} bare>
  <div class="sites">
    {#each visible as site (site.url)}
      <a href={site.url} title="{site.title || hostname(site.url)}&#10;{site.url}" aria-label={site.title || hostname(site.url)}>
        <span class="icon"><Favicon url={site.url} size={24} /></span>
      </a>
    {:else}
      <p class="muted">{t.topSites.empty}</p>
    {/each}
  </div>
</Panel>

<style>
  .sites {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-content: center;
    gap: calc(6px * var(--s)) calc(10px * var(--s));
  }
  a {
    display: grid;
    place-items: center;
    /* Frameless on the background, like Chrome shortcuts. */
    padding: calc(4px * var(--s));
    border-radius: 18px;
    transition:
      background 0.15s,
      transform 0.15s;
  }
  a:hover,
  a:focus-visible {
    transform: translateY(-2px);
  }
  a:focus-visible {
    outline: 2px solid var(--accent);
  }
  /* Same tile as a bookmark in the Icons view (BookmarkTile .app-icon), in glass, because it is on the background. */
  .icon {
    width: calc(44px * var(--s));
    height: calc(44px * var(--s));
    border-radius: 16px;
    display: grid;
    place-items: center;
    background: var(--noise), var(--card-bg);
    backdrop-filter: blur(var(--glass-blur)) saturate(140%);
    box-shadow:
      inset 0 0 0 1px var(--card-border),
      var(--glass-highlight),
      var(--card-shadow);
    transition: box-shadow 0.15s;
  }
  a:hover .icon {
    box-shadow:
      inset 0 0 0 1px var(--card-border-hover),
      var(--glass-highlight),
      var(--card-shadow);
  }
  .muted {
    color: var(--text-on-bg);
    text-shadow: 0 1px 6px rgb(0 0 0 / 0.55);
    margin: 0;
  }
</style>
