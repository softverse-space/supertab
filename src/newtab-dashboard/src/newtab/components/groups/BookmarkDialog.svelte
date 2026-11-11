<script lang="ts">
  import { t } from '$lib/i18n';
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
    dlg?.mode === 'add' ? t.bookmarks.addLink : dlg?.mode === 'addFolder' ? t.bookmarks.newFolder : folderMode ? t.bookmarks.renameFolder : t.bookmarks.editLink,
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
      if (s.mode === 'addFolder') await createBookmark({ parentId: s.parentId, title: title.trim() || t.bookmarks.newFolder });
      if (s.mode === 'edit') await updateBookmark(s.node.id, folderMode ? { title: title.trim() } : { title: title.trim(), url: cleanUrl });
      ui.bookmarkDialog = null;
    } catch {
      toasts.push(t.bookmarks.saveFailed);
    }
  }
</script>

<Dialog open={dlg !== null} title={heading} onclose={() => (ui.bookmarkDialog = null)}>
  <form onsubmit={submit}>
    <label class="field">
      <span>{t.bookmarks.name}</span>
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
      <button type="button" class="btn" onclick={() => (ui.bookmarkDialog = null)}>{t.common.cancel}</button>
      <button class="btn primary">{t.common.save}</button>
    </div>
  </form>
</Dialog>
