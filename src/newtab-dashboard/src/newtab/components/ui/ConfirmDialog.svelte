<script lang="ts">
  import { t } from '$lib/i18n';
  import { ui } from '$lib/state.svelte';
  import Dialog from './Dialog.svelte';

  function answer(ok: boolean) {
    ui.confirm?.resolve(ok);
    ui.confirm = null;
  }
</script>

<Dialog open={ui.confirm !== null} title={t.common.confirmation} onclose={() => answer(false)}>
  <p>{ui.confirm?.message}</p>
  <div class="row-end">
    <button class="btn" onclick={() => answer(false)}>{t.common.cancel}</button>
    <button class="btn danger" onclick={() => answer(true)}>{ui.confirm?.confirmLabel}</button>
  </div>
</Dialog>
