<script lang="ts">
  import { onMount } from 'svelte';
  import { t } from '$lib/i18n';
  import { handleNodeRemoved, refreshGroupPaths, resolveGroupFolders } from '$lib/actions';
  import { resolveBackground } from '$lib/background';
  import { ACCENT_PRESETS, hsFromGradient, hsFromImage, NEUTRAL, snapHs, themeColorVars, type Hs } from '$lib/colors';
  import LayoutGrid from '@lucide/svelte/icons/layout-grid';
  import SearchIcon from '@lucide/svelte/icons/search';
  import CommandPalette from './components/CommandPalette.svelte';
  import HoverPreview from './components/groups/HoverPreview.svelte';
  import ColorPicker from './components/ui/ColorPicker.svelte';
  import Settings from '@lucide/svelte/icons/settings';
  import { PREVIEW_MESSAGE } from '$lib/previews';
  import { bookmarks, groupFolders, previews, settings, toasts, ui } from '$lib/state.svelte';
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
    void checkShortcut();
    // "#folder=<id>" opens a folder modal (link from the toolbar popup).
    const folder = new URLSearchParams(location.hash.slice(1)).get('folder');
    if (folder) {
      ui.folderModal = folder;
      history.replaceState(null, '', location.pathname);
    }
    const onRemoved = (_id: string, info: { node: chrome.bookmarks.BookmarkTreeNode }) => handleNodeRemoved(info.node);
    chrome.bookmarks.onRemoved.addListener(onRemoved);
    const flush = () => void settings.flush();
    window.addEventListener('pagehide', flush);
    return () => {
      chrome.bookmarks.onRemoved.removeListener(onRemoved);
      window.removeEventListener('pagehide', flush);
    };
  });

  /**
   * Chrome assigns the suggested shortcut (⌘K) only when it is free and mostly only at install.
   * When no shortcut is set, tell the user once a day and offer the settings page (ADR-0013).
   */
  async function checkShortcut() {
    try {
      const cmd = (await chrome.commands.getAll()).find((c) => c.name === '_execute_action');
      if (cmd?.shortcut) return;
      const today = new Date().toDateString();
      if (localStorage.getItem('shortcutHint') === today) return;
      localStorage.setItem('shortcutHint', today);
      toasts.push(
        t.app.shortcutMissing,
        { label: t.app.shortcutSet, run: () => void chrome.tabs.create({ url: 'chrome://extensions/shortcuts' }) },
        12000,
      );
    } catch {
      // commands API or storage not available: nothing to show.
    }
  }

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
  const theme = $derived.by(() => {
    const mode = settings.value.theme;
    return mode === 'system' ? (systemDark ? 'dark' : 'light') : mode;
  });

  /** Color of the current background. Used when the accent is "auto". */
  let backgroundHs = $state<Hs | undefined>();

  $effect(() => {
    if (!settings.loaded) return;
    const accent = settings.value.appearance.accent;
    if (accent === 'auto' && !backgroundHs) return; // Wait for the background, keep the cached colors meanwhile.
    const hs =
      accent === 'auto'
        ? snapHs(backgroundHs!)
        : accent === 'neutral'
          ? NEUTRAL
          : (ACCENT_PRESETS.find((p) => p.id === accent)?.hs ?? NEUTRAL);
    // In auto mode the panels take the real background hue; the accent takes the snapped hue.
    const vars = themeColorVars(hs, theme, accent === 'auto' ? backgroundHs : hs);
    const root = document.documentElement;
    for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
    try {
      // theme-init.js applies these before the app loads, so colors do not flash.
      localStorage.setItem('themeVars', JSON.stringify(vars));
    } catch {
      // Storage can be blocked.
    }
  });

  $effect(() => {
    document.documentElement.dataset.theme = theme;
    ui.theme = theme;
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
    root.setProperty('--s', String(a.scale));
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
      const src = r.src;
      if (src) {
        const img = new Image();
        // Unsplash sends CORS headers, so the color of the photo can be read. Other URLs may not.
        if (src.startsWith('https://images.unsplash.com/')) img.crossOrigin = 'anonymous';
        img.src = src;
        await img.decode().catch(() => undefined);
        if (cancelled) return;
        backgroundHs = hsFromImage(img);
      } else {
        backgroundHs = hsFromGradient(r.css);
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

  const layout = $derived(settings.value.header.layout);

  /** The header with the search field is on screen. Then the toolbar search button is a duplicate. */
  let headerEl: HTMLElement | undefined = $state();
  let headerVisible = $state(false);
  $effect(() => {
    const el = headerEl;
    if (!el) {
      headerVisible = false;
      return;
    }
    const io = new IntersectionObserver(([entry]) => (headerVisible = entry?.isIntersecting ?? false));
    io.observe(el.querySelector('form') ?? el);
    return () => io.disconnect();
  });
</script>

<div class="toolbar">
  {#if !headerVisible}
    <button
      class="icon-btn"
      title={`${t.common.searchBookmarks} (⌘K)`}
      aria-label={t.common.searchBookmarks}
      onclick={() => ui.openPalette()}><SearchIcon size={18} /></button
    >
  {/if}
  <button
    class="icon-btn"
    class:active={ui.editMode}
    title={t.app.editLayout}
    aria-label={t.app.editLayout}
    aria-pressed={ui.editMode}
    onclick={() => (ui.editMode = !ui.editMode)}><LayoutGrid size={18} /></button
  >
  <button class="icon-btn" title={t.settings.title} aria-label={t.settings.title} onclick={() => (ui.settingsOpen = true)}
    ><Settings size={18} /></button
  >
</div>

<!-- Header layout (ADR-0025). It waits for the settings, so the wrong layout does not flash. -->
<main class="layout-{layout}">
  {#if settings.loaded}
    {#if layout !== 'widgets'}
      <header class="top" bind:this={headerEl}>
        <Clock variant={layout} />
        <SearchBar />
      </header>
    {/if}
    <Dashboard />
  {/if}
</main>

<FolderModal />
<CommandPalette />
<HoverPreview />
<BookmarkDialog />
<SettingsDrawer />
<ContextMenu />
<ColorPicker />
<ConfirmDialog />
<Toasts />

<style>
  main {
    /* 14 grid columns of ~100 px (ADR-0017). */
    max-width: calc(1400px * var(--s) + 32px);
    margin: 0 auto;
    padding: 20px 16px 48px;
    display: grid;
    gap: calc(14px * var(--s));
  }
  .top {
    display: grid;
    justify-items: center;
    gap: calc(16px * var(--s));
  }
  .top :global(form) {
    width: min(calc(640px * var(--s)), 100%);
  }
  /* corner: the clock is in the top left corner of the page, the search is top center. */
  .layout-corner .top :global(.clock) {
    position: absolute;
    top: 16px;
    left: 24px;
  }
  /* bar: clock | search | room for the toolbar. The search gets narrower before it touches the clock. */
  .layout-bar .top {
    grid-template-columns: minmax(max-content, 1fr) minmax(0, calc(640px * var(--s))) minmax(140px, 1fr);
    align-items: center;
    gap: 16px;
  }
  .layout-bar .top :global(.clock) {
    justify-self: start;
  }
  .layout-bar .top :global(form) {
    width: 100%;
  }
  main.layout-inline {
    padding-top: calc(28px * var(--s));
  }
  /* widgets: no header. The grid starts below the toolbar, so the toolbar does not cover a panel. */
  main.layout-widgets {
    padding-top: 64px;
  }
  /* Narrow window: no room beside the search. The clock goes back above the search, centered. */
  @media (max-width: 1100px) {
    .layout-bar .top {
      grid-template-columns: none;
      gap: calc(16px * var(--s));
    }
    .layout-corner .top :global(.clock),
    .layout-bar .top :global(.clock) {
      position: static;
      justify-self: center;
      text-align: center;
    }
    .top :global(.clock .extra) {
      justify-content: center;
    }
  }
  .toolbar {
    position: fixed;
    top: 16px;
    right: 16px;
    display: flex;
    gap: 8px;
    z-index: 100;
  }
  .toolbar :global(.icon-btn) {
    width: 40px;
    height: 40px;
    color: var(--text);
    background: var(--noise), var(--glass-bg);
    border: 1px solid var(--glass-border);
    backdrop-filter: blur(16px) saturate(130%);
    box-shadow: var(--glass-highlight), var(--card-shadow);
  }
  .toolbar :global(.icon-btn:hover) {
    background: var(--noise), rgb(var(--glass-rgb) / 0.8);
  }
  .toolbar :global(.icon-btn.active) {
    background: var(--accent);
    color: var(--accent-contrast);
  }
</style>
