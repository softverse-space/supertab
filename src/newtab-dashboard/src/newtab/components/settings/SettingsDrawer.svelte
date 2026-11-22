<script lang="ts">
  import { t } from '$lib/i18n';
  import X from '@lucide/svelte/icons/x';
  import Check from '@lucide/svelte/icons/check';
  import Plus from '@lucide/svelte/icons/plus';
  import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard';
  import Palette from '@lucide/svelte/icons/palette';
  import SlidersHorizontal from '@lucide/svelte/icons/sliders-horizontal';
  import DatabaseBackup from '@lucide/svelte/icons/database-backup';
  import Bookmark from '@lucide/svelte/icons/bookmark';
  import LayoutGrid from '@lucide/svelte/icons/layout-grid';
  import Wallpaper from '@lucide/svelte/icons/wallpaper';
  import Layers from '@lucide/svelte/icons/layers';
  import Search from '@lucide/svelte/icons/search';
  import Image from '@lucide/svelte/icons/image';
  import Cloud from '@lucide/svelte/icons/cloud';
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
  import { addWidget } from '$lib/actions';
  import { defaultSettings, HEADER_WIDGETS, WIDGET_DEFAULTS } from '$lib/settings';
  import { settings, ui } from '$lib/state.svelte';
  import { AVAILABLE_WIDGETS } from '../widgets/registry';
  import HeaderSettings from './HeaderSettings.svelte';
  import PanelTop from '@lucide/svelte/icons/panel-top';
  import BackgroundSettings from './BackgroundSettings.svelte';
  import BackupSettings from './BackupSettings.svelte';
  import FolderPicker from './FolderPicker.svelte';
  import PanelSettings from './PanelSettings.svelte';
  import PreviewSettings from './PreviewSettings.svelte';
  import SearchSettings from './SearchSettings.svelte';
  import Section from './Section.svelte';
  import SyncSettings from './SyncSettings.svelte';
  import ThemeSettings from './ThemeSettings.svelte';

  type Tab = 'content' | 'appearance' | 'features' | 'data';
  const TABS: { id: Tab; label: string; icon: typeof Palette }[] = [
    { id: 'content', label: t.settings.tabContent, icon: LayoutDashboard },
    { id: 'appearance', label: t.settings.tabAppearance, icon: Palette },
    { id: 'features', label: t.settings.tabFeatures, icon: SlidersHorizontal },
    { id: 'data', label: t.settings.tabData, icon: DatabaseBackup },
  ];

  let tab = $state<Tab>('content');
  let body: HTMLElement | undefined = $state();

  // The clock and search widgets exist only in the 'widgets' header layout (ADR-0025).
  const widgets = $derived(
    settings.value.header.layout === 'widgets' ? AVAILABLE_WIDGETS : AVAILABLE_WIDGETS.filter((w) => !HEADER_WIDGETS.includes(w)),
  );
  const used = $derived(new Set(settings.value.items.flatMap((i) => (i.kind === 'widget' ? [i.widget] : []))));

  function select(next: Tab) {
    tab = next;
    body?.scrollTo({ top: 0 });
  }

  function onTabKey(event: KeyboardEvent) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    const i = TABS.findIndex((x) => x.id === tab);
    const next = TABS[(i + (event.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length]!;
    select(next.id);
    (event.currentTarget as HTMLElement).querySelector<HTMLElement>(`[data-tab="${next.id}"]`)?.focus();
  }

  function resetAppearance() {
    const d = defaultSettings();
    settings.update((s) => {
      s.appearance = d.appearance;
      s.glassBlur = d.glassBlur;
    });
  }
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && ui.settingsOpen && (ui.settingsOpen = false)} />

{#if ui.settingsOpen}
  <div class="backdrop" onclick={() => (ui.settingsOpen = false)} role="presentation"></div>
  <aside class="glass drawer" aria-label={t.settings.title}>
    <header>
      <div class="title">
        <h2>{t.settings.title}</h2>
        <button class="icon-btn" aria-label={t.common.close} onclick={() => (ui.settingsOpen = false)}><X size={18} /></button>
      </div>
      <!-- svelte-ignore a11y_interactive_supports_focus -->
      <div class="tabs" role="tablist" aria-label={t.settings.tabs} onkeydown={onTabKey}>
        {#each TABS as item (item.id)}
          {@const Icon = item.icon}
          <button
            role="tab"
            id="settings-tab-{item.id}"
            data-tab={item.id}
            aria-selected={tab === item.id}
            aria-controls="settings-panel"
            tabindex={tab === item.id ? 0 : -1}
            class:active={tab === item.id}
            onclick={() => select(item.id)}
          >
            <Icon size={18} />
            <span>{item.label}</span>
          </button>
        {/each}
      </div>
    </header>

    <div class="body" bind:this={body} id="settings-panel" role="tabpanel" aria-labelledby="settings-tab-{tab}">
      {#if tab === 'content'}
        <Section title={t.settings.groups} icon={Bookmark}>
          <FolderPicker />
        </Section>
        <Section title={t.settings.widgets} icon={LayoutGrid} hint={t.settings.widgetsHint}>
          <div class="widgets">
            {#each widgets as widget (widget)}
              <button class="widget" class:used={used.has(widget)} disabled={used.has(widget)} onclick={() => addWidget(widget)}>
                <span>{WIDGET_DEFAULTS[widget].title}</span>
                {#if used.has(widget)}<Check size={15} />{:else}<Plus size={15} />{/if}
              </button>
            {/each}
          </div>
        </Section>
      {:else if tab === 'appearance'}
        <Section title={t.settings.theme} icon={Palette}>
          <ThemeSettings />
        </Section>
        <Section title={t.header.title} icon={PanelTop} hint={t.header.hint}>
          <HeaderSettings />
        </Section>
        <Section title={t.settings.background} icon={Wallpaper}>
          <BackgroundSettings />
        </Section>
        <Section title={t.settings.panels} icon={Layers}>
          <PanelSettings />
        </Section>
        <button class="btn small reset" onclick={resetAppearance}><RotateCcw size={14} />{t.appearance.reset}</button>
      {:else if tab === 'features'}
        <Section title={t.settings.search} icon={Search}>
          <SearchSettings />
        </Section>
        <Section title={t.settings.previews} icon={Image}>
          <PreviewSettings />
        </Section>
      {:else}
        <Section title={t.settings.backup} icon={DatabaseBackup} hint={t.backup.hint}>
          <BackupSettings />
        </Section>
        <Section title={t.settings.sync} icon={Cloud}>
          <SyncSettings />
        </Section>
      {/if}
      <footer>SuperTab Dashboard by Softverse {chrome.runtime.getManifest().version}</footer>
    </div>
  </aside>
{/if}

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 500;
    background: var(--scrim-soft);
  }
  .drawer {
    position: fixed;
    top: 0.75rem;
    right: 0.75rem;
    bottom: 0.75rem;
    width: min(30rem, calc(100vw - 1.5rem));
    z-index: 501;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: var(--panel-solid);
  }
  header {
    flex: none;
    padding: 1rem 1.1rem 0.75rem;
    border-bottom: 1px solid var(--glass-border);
  }
  .title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0.75rem;
  }
  h2 {
    margin: 0;
    font-size: 1.2rem;
  }
  .tabs {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0.2rem;
    padding: 0.2rem;
    border-radius: 0.9rem;
    background: var(--surface-strong);
  }
  .tabs button {
    display: grid;
    justify-items: center;
    gap: 0.2rem;
    padding: 0.45rem 0.25rem 0.4rem;
    border: 0;
    border-radius: 0.7rem;
    background: none;
    color: var(--text-muted);
    font: inherit;
    font-size: var(--fs-xs);
    font-weight: 500;
    cursor: pointer;
    transition:
      background 0.15s,
      color 0.15s;
  }
  .tabs button:hover {
    color: var(--text);
  }
  .tabs button.active {
    background: var(--panel-solid);
    color: var(--accent);
    box-shadow: 0 1px 4px rgb(0 0 0 / 0.15);
  }
  .tabs button.active span {
    color: var(--text);
  }
  .body {
    flex: 1;
    overflow: auto;
    padding: 0.9rem 1.1rem 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }
  .widgets {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.4rem;
  }
  .widget {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.55rem 0.7rem;
    border: 1px solid var(--card-border);
    border-radius: 0.65rem;
    background: var(--btn-bg);
    color: inherit;
    font: inherit;
    font-size: 0.83rem;
    text-align: left;
    cursor: pointer;
    transition: background 0.15s;
  }
  .widget:hover:not(:disabled) {
    background: var(--btn-bg-hover);
  }
  .widget :global(svg) {
    flex: none;
    color: var(--accent);
  }
  .widget.used {
    cursor: default;
    color: var(--text-muted);
    background: none;
  }
  .widget.used :global(svg) {
    color: var(--text-muted);
  }
  .reset {
    align-self: flex-start;
  }
  footer {
    margin-top: 0.5rem;
    color: var(--text-muted);
    font-size: var(--fs-xs);
  }
</style>
