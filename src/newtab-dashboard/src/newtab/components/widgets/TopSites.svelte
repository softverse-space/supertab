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

<Panel title="Top Sites">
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
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(78px, 1fr));
    gap: 8px;
  }
  a {
    display: grid;
    justify-items: center;
    gap: 6px;
    color: inherit;
    text-decoration: none;
    padding: 6px 4px;
    border-radius: 12px;
    min-width: 0;
  }
  a:hover,
  a:focus-visible {
    background: var(--hover);
    outline: none;
  }
  .icon {
    width: 56px;
    height: 56px;
    border-radius: 14px;
    display: grid;
    place-items: center;
    background: rgb(255 255 255 / 0.08);
  }
  .icon img {
    width: 32px;
    height: 32px;
  }
  .name {
    font-size: 0.75rem;
    max-width: 100%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .muted {
    color: var(--text-muted);
    grid-column: 1 / -1;
  }
</style>
