<script lang="ts">
  import { ui } from '$lib/state.svelte';
  import Dialog from './Dialog.svelte';

  function answer(ok: boolean) {
    ui.confirm?.resolve(ok);
    ui.confirm = null;
  }
</script>

<Dialog open={ui.confirm !== null} title="Potvrdenie" onclose={() => answer(false)}>
  <p>{ui.confirm?.message}</p>
  <div class="row-end">
    <button class="btn" onclick={() => answer(false)}>Zrušiť</button>
    <button class="btn danger" onclick={() => answer(true)}>{ui.confirm?.confirmLabel}</button>
  </div>
</Dialog>
