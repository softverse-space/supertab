<script lang="ts">
  import { t } from '$lib/i18n';
  import { exportBackup, importBackup } from '$lib/actions';
  import { toasts } from '$lib/state.svelte';
  import Download from '@lucide/svelte/icons/download';
  import Upload from '@lucide/svelte/icons/upload';

  let busy = $state(false);

  async function run(task: () => Promise<void>) {
    busy = true;
    try {
      await task();
    } catch (e) {
      toasts.push(t.backup.failed(e instanceof Error ? e.message : String(e)));
    } finally {
      busy = false;
    }
  }

  function onFile(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (file) void run(() => importBackup(file));
  }
</script>

<div class="actions">
  <button class="btn" disabled={busy} onclick={() => void run(exportBackup)}><Download size={15} />{t.backup.export}</button>
  <label class="btn" class:disabled={busy}>
    <Upload size={15} />{t.backup.import}
    <input type="file" accept="application/json,.json" disabled={busy} onchange={onFile} />
  </label>
</div>

<style>
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  label.disabled {
    opacity: 0.55;
    pointer-events: none;
  }
  input {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
    pointer-events: none;
  }
</style>
