<script lang="ts">
  import { faviconUrl } from '$lib/favicon';
  import { settings } from '$lib/state.svelte';
  import { hostname } from '$lib/url';
  import Panel from '../ui/Panel.svelte';

  let sites = $state<chrome.topSites.MostVisitedURL[]>([]);

  $effect(() => {
    chrome.topSites.get().then((s) => (sites = s));
  });

  const visible = $derived(sites.slice(0, settings.value.topSites.limit));
</script>

<!-- Chrome-like shortcuts: a centered row without a header. -->
<Panel title="Top Sites" bare>
  <div class="sites">
    {#each visible as site (site.url)}
      <a href={site.url} title="{site.title}&#10;{site.url}">
        <span class="icon"><img src={faviconUrl(site.url, 64)} alt="" /></span>
        <span class="name">{site.title || hostname(site.url)}</span>
      </a>
    {:else}
      <p class="muted">Chrome zatiaľ nemá najnavštevovanejšie stránky.</p>
    {/each}
  </div>
</Panel>

<style>
  .sites {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 4px 8px;
  }
  a {
    width: 104px;
    display: grid;
    justify-items: center;
    gap: 8px;
    /* Frameless on the background, like Chrome shortcuts. */
    color: var(--text-on-bg);
    text-shadow: 0 1px 6px rgb(0 0 0 / 0.55);
    text-decoration: none;
    padding: 12px 6px 10px;
    border-radius: 16px;
    transition: background 0.15s;
  }
  a:hover,
  a:focus-visible {
    background: rgb(255 255 255 / 0.14);
    backdrop-filter: blur(12px);
    outline: none;
  }
  .icon {
    width: 52px;
    height: 52px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--noise), var(--search-bg);
    backdrop-filter: blur(16px) saturate(140%);
    box-shadow:
      var(--glass-highlight),
      var(--card-shadow);
  }
  .icon img {
    width: 28px;
    height: 28px;
  }
  .name {
    font-size: 0.8rem;
    font-weight: 500;
    max-width: 100%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .muted {
    color: var(--text-on-bg);
    text-shadow: 0 1px 6px rgb(0 0 0 / 0.55);
    margin: 0;
  }
</style>
