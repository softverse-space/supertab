<script lang="ts">
  import {
    clearPreviews,
    countPreviews,
    hasPreviewPermission,
    PREVIEW_PERMISSION,
    requestPreviewPermission,
  } from '$lib/previews';
  import { previews, settings, toasts } from '$lib/state.svelte';

  let count = $state(0);
  let granted = $state(false);

  $effect(() => {
    void previews.version;
    void countPreviews().then((n) => (count = n));
    void hasPreviewPermission().then((g) => (granted = g));
  });

  const enabled = $derived(settings.value.previews.enabled && granted);

  async function toggle(event: Event) {
    const on = (event.currentTarget as HTMLInputElement).checked;
    if (on) {
      // The permission request must be the first await in the click handler.
      const ok = await requestPreviewPermission();
      granted = ok;
      if (!ok) {
        toasts.push('Bez prístupu k stránkam extension nemôže robiť náhľady.');
        return;
      }
      settings.update((s) => (s.previews.enabled = true));
    } else {
      settings.update((s) => (s.previews.enabled = false));
      granted = !(await chrome.permissions.remove(PREVIEW_PERMISSION));
    }
  }

  async function clearAll() {
    await clearPreviews();
    previews.version++;
    toasts.push('Všetky náhľady sú vymazané.');
  }
</script>

<label class="switch">
  <input type="checkbox" checked={enabled} onchange={toggle} />
  <span>Robiť náhľady stránok</span>
</label>
<p class="hint">
  Keď otvoríte stránku z bookmarkov alebo z Top Sites, extension urobí jej malý screenshot. Screenshoty zostanú len
  v tomto prehliadači. Funkcia potrebuje prístup ku všetkým stránkam.
</p>
<div class="row">
  <span class="hint">Uložené náhľady: {count}</span>
  <button class="btn small" disabled={count === 0} onclick={clearAll}>Vymazať všetky</button>
</div>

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
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
</style>
