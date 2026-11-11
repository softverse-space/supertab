<script lang="ts">
  import { onMount } from 'svelte';
  import { handleNodeRemoved, refreshGroupPaths, resolveGroupFolders } from '$lib/actions';
  import { resolveBackground } from '$lib/background';
  import { PREVIEW_MESSAGE } from '$lib/previews';
  import { bookmarks, groupFolders, previews, settings, ui } from '$lib/state.svelte';
  import BookmarkDialog from './components/groups/BookmarkDialog.svelte';
  import Clock from './components/Clock.svelte';
  import Dashboard from './components/Dashboard.svelte';
  import FolderModal from './components/groups/FolderModal.svelte';
  import SearchBar from './components/SearchBar.svelte';
  import SettingsDrawer from './components/settings/SettingsDrawer.svelte';
  import ConfirmDialog from './components/ui/ConfirmDialog.svelte';
  import ContextMenu from './components/ui/ContextMenu.svelte';
  import Toasts from './components/ui/Toasts.svelte';

  onMount(() => {
    bookmarks.start();
    previews.start(PREVIEW_MESSAGE);
    void groupFolders.load().then(() => settings.init());
    const onRemoved = (_id: string, info: { node: chrome.bookmarks.BookmarkTreeNode }) => handleNodeRemoved(info.node);
    chrome.bookmarks.onRemoved.addListener(onRemoved);
    const flush = () => void settings.flush();
    window.addEventListener('pagehide', flush);
    return () => {
      chrome.bookmarks.onRemoved.removeListener(onRemoved);
      window.removeEventListener('pagehide', flush);
    };
  });

  // Find group folders on this device, then keep folder paths current after a rename or move.
  $effect(() => {
    void bookmarks.version;
    const groups = settings.value.items.filter((i) => i.kind === 'group').map((i) => i.id).join();
    if (!settings.loaded) return;
    void groups;
    void resolveGroupFolders().then(refreshGroupPaths);
  });

  // Theme: "system" follows the operating system and reacts to its changes.
  let systemDark = $state(window.matchMedia('(prefers-color-scheme: dark)').matches);
  $effect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => (systemDark = mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  });
  $effect(() => {
    const mode = settings.value.theme;
    const theme = mode === 'system' ? (systemDark ? 'dark' : 'light') : mode;
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // Storage can be blocked. The theme then applies after settings load.
    }
  });

  // Apply background and glass settings to the document.
  $effect(() => {
    const root = document.documentElement.style;
    root.setProperty('--bg-dim', String(settings.value.backgroundDim));
    root.setProperty('--glass-blur', `${settings.value.glassBlur}px`);
    const a = settings.value.appearance;
    root.setProperty('--glass-alpha', String(a.panelOpacity));
    root.setProperty('--shadow', String(a.shadow));
    root.setProperty('--radius', `${a.panelRadius}px`);
    root.setProperty('--tile-radius', `${a.tileRadius}px`);
  });

  $effect(() => {
    if (!settings.loaded) return;
    const bg = settings.value.background;
    let objectUrl: string | undefined;
    let cancelled = false;
    void resolveBackground($state.snapshot(bg)).then(async (r) => {
      if (cancelled) {
        if (r.objectUrl) URL.revokeObjectURL(r.objectUrl);
        return;
      }
      objectUrl = r.objectUrl;
      // Decode the image first, so it appears at once with a fade and not line by line.
      const src = r.css.match(/^url\("(.+)"\)$/)?.[1];
      if (src) {
        const img = new Image();
        img.src = src;
        await img.decode().catch(() => undefined);
        if (cancelled) return;
      }
      const root = document.documentElement;
      root.style.setProperty('--bg', r.css);
      root.classList.add('bg-ready');
    });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  });
</script>

<div class="toolbar">
  <button
    class="icon-btn"
    class:active={ui.editMode}
    title="Upraviť rozloženie"
    aria-label="Upraviť rozloženie"
    aria-pressed={ui.editMode}
    onclick={() => (ui.editMode = !ui.editMode)}>✎</button
  >
  <button class="icon-btn" title="Nastavenia" aria-label="Nastavenia" onclick={() => (ui.settingsOpen = true)}>⚙</button>
</div>

<main>
  <header class="top">
    <Clock />
    <SearchBar />
  </header>
  {#if settings.loaded}
    <Dashboard />
  {/if}
</main>

<FolderModal />
<BookmarkDialog />
<SettingsDrawer />
<ContextMenu />
<ConfirmDialog />
<Toasts />

<style>
  main {
    max-width: 1200px;
    margin: 0 auto;
    padding: 40px 16px 64px;
    display: grid;
    gap: 28px;
  }
  .top {
    display: grid;
    gap: 20px;
    justify-items: center;
  }
  .top :global(form) {
    width: min(720px, 100%);
  }
  .toolbar {
    position: fixed;
    top: 12px;
    right: 12px;
    display: flex;
    gap: 4px;
    z-index: 100;
  }
  .toolbar :global(.icon-btn) {
    width: 38px;
    height: 38px;
    font-size: 1.2rem;
    background: var(--glass-bg);
    backdrop-filter: blur(12px);
  }
  .toolbar :global(.icon-btn.active) {
    background: var(--accent);
    color: var(--accent-contrast);
  }
</style>
