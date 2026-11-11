<script lang="ts">
  import { createBookmark, isFolder, updateBookmark } from '$lib/bookmarks';
  import { toasts, ui } from '$lib/state.svelte';
  import { normalizeUserUrl } from '$lib/url';
  import Dialog from '../ui/Dialog.svelte';

  let title = $state('');
  let url = $state('');

  const dlg = $derived(ui.bookmarkDialog);
  const folderMode = $derived(
    dlg?.mode === 'addFolder' || (dlg?.mode === 'edit' && isFolder(dlg.node)),
  );
  const heading = $derived(
    dlg?.mode === 'add' ? 'Pridať odkaz' : dlg?.mode === 'addFolder' ? 'Nový priečinok' : folderMode ? 'Premenovať priečinok' : 'Upraviť odkaz',
  );

  $effect(() => {
    const s = ui.bookmarkDialog;
    title = s?.mode === 'edit' ? s.node.title : '';
    url = s?.mode === 'edit' ? (s.node.url ?? '') : '';
  });

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    const s = ui.bookmarkDialog;
    if (!s) return;
    const cleanUrl = normalizeUserUrl(url);
    try {
      if (s.mode === 'add') await createBookmark({ parentId: s.parentId, title: title.trim() || cleanUrl, url: cleanUrl });
      if (s.mode === 'addFolder') await createBookmark({ parentId: s.parentId, title: title.trim() || 'Nový priečinok' });
      if (s.mode === 'edit') await updateBookmark(s.node.id, folderMode ? { title: title.trim() } : { title: title.trim(), url: cleanUrl });
      ui.bookmarkDialog = null;
    } catch {
      toasts.push('Zmenu sa nepodarilo uložiť. Skontrolujte URL.');
    }
  }
</script>

<Dialog open={dlg !== null} title={heading} onclose={() => (ui.bookmarkDialog = null)}>
  <form onsubmit={submit}>
    <label class="field">
      <span>Názov</span>
      <!-- svelte-ignore a11y_autofocus -->
      <input class="input" bind:value={title} autofocus={folderMode} required={folderMode} />
    </label>
    {#if !folderMode}
      <label class="field">
        <span>URL</span>
        <!-- svelte-ignore a11y_autofocus -->
        <input class="input" bind:value={url} required autofocus placeholder="https://…" />
      </label>
    {/if}
    <div class="row-end">
      <button type="button" class="btn" onclick={() => (ui.bookmarkDialog = null)}>Zrušiť</button>
      <button class="btn primary">Uložiť</button>
    </div>
  </form>
</Dialog>
