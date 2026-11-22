<script lang="ts">
  import { t } from '$lib/i18n';
  import { basename, downloadStatus, formatBytes, formatWhen, progress, type DownloadStatus } from '$lib/downloads';
  import { hostname, isHttpUrl } from '$lib/url';
  import FileIcon from '@lucide/svelte/icons/file';
  import FolderOpen from '@lucide/svelte/icons/folder-open';
  import History from '@lucide/svelte/icons/history';
  import Pause from '@lucide/svelte/icons/pause';
  import Play from '@lucide/svelte/icons/play';
  import X from '@lucide/svelte/icons/x';
  import { untrack } from 'svelte';
  import Panel from '../ui/Panel.svelte';

  /** "downloads.open": the click opens the file. Both are optional (ADR-0023). */
  const PERMISSIONS: chrome.permissions.Permissions = { permissions: ['downloads', 'downloads.open'] };
  const LIMIT = 15;

  interface Row {
    item: chrome.downloads.DownloadItem;
    name: string;
    status: DownloadStatus;
    progress?: number;
  }

  let granted = $state(true);
  let rows = $state<Row[]>([]);
  let loaded = $state(false);
  let now = $state(new Date());
  /** File icons from the OS, by download id. Chrome returns them as data URLs. */
  let icons = $state<Record<number, string>>({});

  const active = $derived(rows.some((r) => r.status === 'progress'));

  async function load() {
    if (!chrome.downloads) return;
    const items = await chrome.downloads.search({ orderBy: ['-startTime'], limit: LIMIT * 2 });
    now = new Date();
    rows = items
      // Downloads without a file name were never started. Incognito downloads stay private (ADR-0022).
      .filter((d) => d.filename && !d.incognito)
      .slice(0, LIMIT)
      .map((d) => ({ item: d, name: basename(d.filename), status: downloadStatus(d), progress: progress(d) }));
    loaded = true;
    for (const r of rows) {
      if (icons[r.item.id] || r.status === 'missing') continue;
      chrome.downloads
        .getFileIcon(r.item.id, { size: 32 })
        .then((url) => url && (icons = { ...icons, [r.item.id]: url }))
        .catch(() => {});
    }
  }

  // Grants can change in another tab. Read the permission again when this tab becomes visible.
  async function check() {
    granted = await chrome.permissions.contains(PERMISSIONS);
    if (granted) await load();
  }

  $effect(() => {
    untrack(() => void check());
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Many events come together (e.g. one per chunk). Load once after them.
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(() => void load(), 150);
    };
    const onVisible = () => document.visibilityState === 'visible' && void check();
    const events = chrome.downloads ? [chrome.downloads.onCreated, chrome.downloads.onChanged, chrome.downloads.onErased] : [];
    for (const e of events) (e as chrome.events.Event<() => void>).addListener(schedule);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearTimeout(timer);
      for (const e of events) (e as chrome.events.Event<() => void>).removeListener(schedule);
      document.removeEventListener('visibilitychange', onVisible);
    };
  });

  // Chrome sends no event for received bytes. While a file downloads, refresh the progress every second.
  $effect(() => {
    if (!active) return;
    const timer = setInterval(() => void load(), 1000);
    return () => clearInterval(timer);
  });

  async function grant() {
    granted = await chrome.permissions.request(PERMISSIONS);
    if (granted) await load();
  }

  function open(r: Row) {
    if (r.status === 'done') void chrome.downloads.open(r.item.id).catch(() => chrome.downloads.show(r.item.id));
  }

  function meta(r: Row): string {
    const parts: string[] = [];
    const { item } = r;
    if (r.status === 'progress' || r.status === 'paused') {
      parts.push(
        item.totalBytes > 0
          ? `${formatBytes(item.bytesReceived)} / ${formatBytes(item.totalBytes)}`
          : formatBytes(item.bytesReceived),
      );
      if (r.status === 'paused') parts.push(t.downloads.paused);
    } else if (r.status === 'failed') {
      parts.push(t.downloads.failed);
    } else if (r.status === 'missing') {
      parts.push(t.downloads.missing);
    } else {
      if (item.fileSize > 0) parts.push(formatBytes(item.fileSize));
      const source = item.finalUrl || item.url;
      if (isHttpUrl(source)) parts.push(hostname(source));
    }
    parts.push(formatWhen(item.startTime, now));
    return parts.join(' · ');
  }
</script>

{#snippet actions()}
  {#if granted}
    <button class="icon-btn" onclick={() => chrome.downloads.showDefaultFolder()} title={t.downloads.openFolder} aria-label={t.downloads.openFolder}>
      <FolderOpen size={15} />
    </button>
    <button class="icon-btn" onclick={() => chrome.tabs.create({ url: 'chrome://downloads' })} title={t.downloads.all} aria-label={t.downloads.all}>
      <History size={15} />
    </button>
  {/if}
{/snippet}

<Panel title={t.widgets.downloads} {actions}>
  {#if !granted}
    <p class="muted">{t.downloads.permission}</p>
    <button class="btn small" onclick={grant}>{t.recentlyClosed.allow}</button>
  {:else if loaded}
    <ul>
      {#each rows as r (r.item.id)}
        <li class:dim={r.status === 'missing' || r.status === 'failed'}>
          <button class="main" onclick={() => open(r)} disabled={r.status !== 'done'} title={r.status === 'done' ? t.downloads.open(r.name) : r.name}>
            <span class="icon">
              {#if icons[r.item.id]}
                <img src={icons[r.item.id]} alt="" width="20" height="20" />
              {:else}
                <FileIcon size={18} />
              {/if}
            </span>
            <span class="text">
              <span class="name" class:strike={r.status === 'missing'}>{r.name}</span>
              <span class="meta">{meta(r)}</span>
              {#if r.status === 'progress' || r.status === 'paused'}
                <span class="bar" class:indeterminate={r.progress === undefined}>
                  <span style:width="{(r.progress ?? 0.3) * 100}%"></span>
                </span>
              {/if}
            </span>
          </button>
          <span class="row-actions">
            {#if r.status === 'progress'}
              <button class="icon-btn" onclick={() => chrome.downloads.pause(r.item.id)} title={t.downloads.pause} aria-label={t.downloads.pause}><Pause size={14} /></button>
            {:else if r.status === 'paused' || (r.status === 'failed' && r.item.canResume)}
              <button class="icon-btn" onclick={() => chrome.downloads.resume(r.item.id)} title={t.downloads.resume} aria-label={t.downloads.resume}><Play size={14} /></button>
            {/if}
            {#if r.status === 'progress' || r.status === 'paused'}
              <button class="icon-btn" onclick={() => chrome.downloads.cancel(r.item.id)} title={t.downloads.cancel} aria-label={t.downloads.cancel}><X size={14} /></button>
            {:else}
              {#if r.status === 'done'}
                <button class="icon-btn" onclick={() => chrome.downloads.show(r.item.id)} title={t.downloads.showInFolder} aria-label={t.downloads.showInFolder}><FolderOpen size={14} /></button>
              {/if}
              <button class="icon-btn" onclick={() => chrome.downloads.erase({ id: r.item.id })} title={t.downloads.remove} aria-label={t.downloads.remove}><X size={14} /></button>
            {/if}
          </span>
        </li>
      {:else}
        <li class="muted">{t.downloads.empty}</li>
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
  li {
    position: relative;
    display: flex;
    align-items: center;
    border-radius: 8px;
  }
  li:hover {
    background: var(--hover);
  }
  li.dim .main {
    opacity: 0.6;
  }
  .main {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 10px;
    background: none;
    border: 0;
    color: inherit;
    font: inherit;
    padding: calc(6px * var(--s)) 8px;
    text-align: left;
    cursor: pointer;
  }
  .main:disabled {
    cursor: default;
  }
  .icon {
    flex: none;
    width: 20px;
    height: 20px;
    display: grid;
    place-items: center;
    color: var(--text-muted);
  }
  .icon img {
    width: 20px;
    height: 20px;
    object-fit: contain;
  }
  .text {
    min-width: 0;
    flex: 1;
    display: grid;
    gap: 1px;
  }
  .name {
    font-size: 0.85rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .name.strike {
    text-decoration: line-through;
  }
  .meta {
    font-size: var(--fs-xs);
    color: var(--text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-variant-numeric: tabular-nums;
  }
  .bar {
    margin-top: 3px;
    height: 3px;
    border-radius: 3px;
    background: var(--surface-strong);
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--accent);
    transition: width 0.4s;
  }
  .bar.indeterminate span {
    animation: slide 1.4s ease-in-out infinite;
  }
  @keyframes slide {
    from {
      transform: translateX(-100%);
    }
    to {
      transform: translateX(340%);
    }
  }
  .row-actions {
    display: flex;
    gap: 2px;
    padding-right: 4px;
    opacity: 0;
    transition: opacity 0.15s;
  }
  li:hover .row-actions,
  .row-actions:focus-within {
    opacity: 1;
  }
  .row-actions .icon-btn {
    width: calc(26px * var(--s));
    height: calc(26px * var(--s));
  }
  .muted {
    color: var(--text-muted);
    font-size: 0.85rem;
  }
</style>
