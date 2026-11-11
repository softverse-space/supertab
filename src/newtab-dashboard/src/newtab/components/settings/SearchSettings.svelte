<script lang="ts">
  import { t } from '$lib/i18n';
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
      if (!allowed) toasts.push(t.searchSettings.denied);
    } else {
      allowed = !(await removeHistoryPermission());
    }
  }
</script>

<label class="switch">
  <input type="checkbox" checked={allowed} onchange={toggle} />
  <span>{t.searchSettings.history}</span>
</label>
<p class="hint">{t.searchSettings.historyHint}</p>
<div class="row">
  <span class="hint">{t.searchSettings.shortcut}: <strong>{shortcut || t.searchSettings.shortcutNone}</strong></span>
  <button class="btn small" onclick={() => void chrome.tabs.create({ url: 'chrome://extensions/shortcuts' })}>{t.searchSettings.change}</button>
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
