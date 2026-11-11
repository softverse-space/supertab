<script lang="ts">
  import { t } from '$lib/i18n';
  import { resolveGroupFolders } from '$lib/actions';
  import { settings, toasts } from '$lib/state.svelte';
  import { isSyncEnabled, setSyncEnabled } from '$lib/storage';

  let enabled = $state(false);
  let busy = $state(false);

  $effect(() => {
    void isSyncEnabled().then((v) => (enabled = v));
  });

  async function toggle(event: Event) {
    const on = (event.currentTarget as HTMLInputElement).checked;
    busy = true;
    try {
      await settings.flush();
      await setSyncEnabled(on);
      await settings.reload();
      await resolveGroupFolders();
      enabled = on;
      toasts.push(on ? t.syncSettings.on : t.syncSettings.off);
    } catch (e) {
      toasts.push(t.syncSettings.failed(e instanceof Error ? e.message : String(e)));
    } finally {
      busy = false;
    }
  }
</script>

<label class="switch">
  <input type="checkbox" checked={enabled} disabled={busy} onchange={toggle} />
  <span>{t.syncSettings.enable}</span>
</label>
<p class="hint">{t.syncSettings.hint}</p>

<style>
  .switch {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
  }
  .hint {
    color: var(--text-muted);
    font-size: 0.82rem;
  }
</style>
