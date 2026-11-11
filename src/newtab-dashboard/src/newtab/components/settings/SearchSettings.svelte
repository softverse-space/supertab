<script lang="ts">
  import { hasHistoryPermission, removeHistoryPermission, requestHistoryPermission } from '$lib/history';
  import { toasts } from '$lib/state.svelte';

  let allowed = $state(false);
  let shortcut = $state('');

  $effect(() => {
    void hasHistoryPermission().then((v) => (allowed = v));
    chrome.commands
      .getAll()
      .then((cmds) => (shortcut = cmds.find((c) => c.name === '_execute_action')?.shortcut ?? ''))
      .catch(() => undefined);
  });

  async function toggle(event: Event) {
    const on = (event.currentTarget as HTMLInputElement).checked;
    if (on) {
      // The permission request must be the first await in the click handler.
      allowed = await requestHistoryPermission();
      if (!allowed) toasts.push('Bez povolenia extension nemôže hľadať v histórii.');
    } else {
      allowed = !(await removeHistoryPermission());
    }
  }
</script>

<label class="switch">
  <input type="checkbox" checked={allowed} onchange={toggle} />
  <span>Hľadať aj v histórii prehliadania</span>
</label>
<p class="hint">
  Paleta ukáže aj stránky z histórie za posledných 90 dní (názov a adresa). Stránky z bookmarkov sa neopakujú. História
  zostane v prehliadači, extension ju nikam neposiela.
</p>
<div class="row">
  <span class="hint">Klávesová skratka: <strong>{shortcut || 'nenastavená'}</strong></span>
  <button class="btn small" onclick={() => void chrome.tabs.create({ url: 'chrome://extensions/shortcuts' })}>Zmeniť</button>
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
  .hint strong {
    color: var(--text);
  }
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
</style>
