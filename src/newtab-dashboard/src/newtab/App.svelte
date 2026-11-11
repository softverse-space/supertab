<script lang="ts">
  import { onMount } from 'svelte';
  import { resolveBackground } from '$lib/background';
  import { bookmarks, settings, ui } from '$lib/state.svelte';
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
    void settings.init();
  });

  // Apply background and glass settings to the document.
  $effect(() => {
    const root = document.documentElement.style;
    root.setProperty('--bg-dim', String(settings.value.backgroundDim));
    root.setProperty('--glass-blur', `${settings.value.glassBlur}px`);
  });

  $effect(() => {
    const bg = settings.value.background;
    let objectUrl: string | undefined;
    let cancelled = false;
    void resolveBackground($state.snapshot(bg)).then((r) => {
      if (cancelled) {
        if (r.objectUrl) URL.revokeObjectURL(r.objectUrl);
        return;
      }
      objectUrl = r.objectUrl;
      document.documentElement.style.setProperty('--bg', r.css);
    });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  });
</script>

<div class="toolbar">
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
</style>
