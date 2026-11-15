<script lang="ts">
  import { t } from '$lib/i18n';
  import { resolveGroupFolders } from '$lib/actions';
  import { settings, toasts } from '$lib/state.svelte';
  import { isSyncEnabled, setSyncEnabled } from '$lib/storage';
  import Toggle from './Toggle.svelte';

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

<Toggle label={t.syncSettings.enable} hint={t.syncSettings.hint} checked={enabled} disabled={busy} onchange={toggle} />
