<script lang="ts">
  import { faviconUrl } from '$lib/favicon';
  import { isHttpUrl } from '$lib/url';
  import Panel from '../ui/Panel.svelte';

  let sessions = $state<chrome.sessions.Session[]>([]);
  let granted = $state(true);

  // Without "tabs" (or host access) Chrome hides the URL and title of closed tabs.
  const TABS: chrome.permissions.Permissions = { permissions: ['tabs'] };
  const ALL_URLS: chrome.permissions.Permissions = { origins: ['<all_urls>'] };

  $effect(() => {
    Promise.all([chrome.permissions.contains(TABS), chrome.permissions.contains(ALL_URLS)]).then(
      ([a, b]) => (granted = a || b),
    );
  });

  async function grant() {
    granted = await chrome.permissions.request(TABS);
    if (granted) load();
  }

  function load() {
    chrome.sessions.getRecentlyClosed({ maxResults: 10 }).then((s) => (sessions = s));
  }

  $effect(() => {
    load();
    chrome.sessions.onChanged.addListener(load);
    return () => chrome.sessions.onChanged.removeListener(load);
  });

  function restore(s: chrome.sessions.Session) {
    const id = s.tab?.sessionId ?? s.window?.sessionId;
    if (id) void chrome.sessions.restore(id);
  }
</script>

<Panel title="Nedávno zatvorené">
  {#if !granted}
    <p class="muted">Chrome ukáže názvy zatvorených kariet, až keď extension povolíte čítať karty.</p>
    <button class="btn small" onclick={grant}>Povoliť</button>
  {:else}
  <ul>
    {#each sessions as s, i (s.tab?.sessionId ?? s.window?.sessionId ?? i)}
      <li>
        <button onclick={() => restore(s)} title={s.tab?.url}>
          {#if s.tab}
            {#if isHttpUrl(s.tab.url)}<img src={faviconUrl(s.tab.url, 16)} alt="" width="16" height="16" />{:else}<span>🗎</span>{/if}
            <span class="title">{s.tab.title || s.tab.url || 'Karta bez názvu'}</span>
          {:else if s.window}
            <span>🗗</span>
            <span class="title">Okno ({s.window.tabs?.length ?? 0} kariet)</span>
          {/if}
        </button>
      </li>
    {:else}
      <li class="muted">Žiadne zatvorené karty.</li>
    {/each}
  </ul>
  {/if}
</Panel>

<style>
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  ul button {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 8px;
    background: none;
    border: 0;
    color: inherit;
    font: inherit;
    font-size: 0.85rem;
    padding: 6px 8px;
    border-radius: 8px;
    cursor: pointer;
    text-align: left;
  }
  ul button:hover {
    background: var(--hover);
  }
  .title {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .muted {
    color: var(--text-muted);
    font-size: 0.85rem;
  }
</style>
