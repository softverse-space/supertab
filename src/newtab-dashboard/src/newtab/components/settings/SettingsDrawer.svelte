<script lang="ts">
  import { t } from '$lib/i18n';
  import X from '@lucide/svelte/icons/x';
  import Check from '@lucide/svelte/icons/check';
  import Plus from '@lucide/svelte/icons/plus';
  import { addWidget } from '$lib/actions';
  import { WIDGET_DEFAULTS, type WidgetType } from '$lib/settings';
  import { settings, ui } from '$lib/state.svelte';
  import { AVAILABLE_WIDGETS } from '../widgets/registry';
  import AppearanceSettings from './AppearanceSettings.svelte';
  import BackgroundSettings from './BackgroundSettings.svelte';
  import FolderPicker from './FolderPicker.svelte';
  import PreviewSettings from './PreviewSettings.svelte';
  import SearchSettings from './SearchSettings.svelte';
  import SyncSettings from './SyncSettings.svelte';

  const used = $derived(new Set(settings.value.items.flatMap((i) => (i.kind === 'widget' ? [i.widget] : []))));
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && ui.settingsOpen && (ui.settingsOpen = false)} />

{#if ui.settingsOpen}
  <div class="backdrop" onclick={() => (ui.settingsOpen = false)} role="presentation"></div>
  <aside class="glass drawer" aria-label={t.settings.title}>
    <header>
      <h2>{t.settings.title}</h2>
      <button class="icon-btn" aria-label={t.common.close} onclick={() => (ui.settingsOpen = false)}><X size={18} /></button>
    </header>

    <section>
      <h3>{t.settings.groups}</h3>
      <FolderPicker />
    </section>

    <section>
      <h3>{t.settings.widgets}</h3>
      <div class="widgets">
        {#each AVAILABLE_WIDGETS as widget (widget)}
          <button class="btn small" disabled={used.has(widget)} onclick={() => addWidget(widget as WidgetType)}>
            {#if used.has(widget)}<Check size={14} />{:else}<Plus size={14} />{/if}
            {WIDGET_DEFAULTS[widget].title}
          </button>
        {/each}
      </div>
    </section>

    <section>
      <h3>{t.settings.search}</h3>
      <SearchSettings />
    </section>

    <section>
      <h3>{t.settings.previews}</h3>
      <PreviewSettings />
    </section>

    <section>
      <h3>{t.settings.appearance}</h3>
      <AppearanceSettings />
    </section>

    <section>
      <h3>{t.settings.background}</h3>
      <BackgroundSettings />
    </section>

    <section>
      <h3>{t.settings.sync}</h3>
      <SyncSettings />
    </section>

    <footer>Newtab Dashboard {chrome.runtime.getManifest().version}</footer>
  </aside>
{/if}

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 500;
    background: rgb(0 0 0 / 0.3);
  }
  .drawer {
    position: fixed;
    top: 12px;
    right: 12px;
    bottom: 12px;
    width: min(420px, calc(100vw - 24px));
    z-index: 501;
    overflow: auto;
    padding: 16px 20px;
    background: var(--panel-solid);
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  h2 {
    margin: 0;
    font-size: 1.2rem;
  }
  section {
    border-top: 1px solid var(--glass-border);
    margin-top: 16px;
    padding-top: 12px;
  }
  h3 {
    margin: 0 0 8px;
    font-size: 0.95rem;
  }
  footer {
    margin-top: 20px;
    color: var(--text-muted);
    font-size: 0.75rem;
  }
  .widgets {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
</style>
