<script lang="ts">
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
      toasts.push(on ? 'Synchronizácia je zapnutá.' : 'Synchronizácia je vypnutá. Nastavenia sú len v tomto prehliadači.');
    } catch (e) {
      toasts.push(`Synchronizáciu sa nepodarilo zmeniť: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      busy = false;
    }
  }
</script>

<label class="switch">
  <input type="checkbox" checked={enabled} disabled={busy} onchange={toggle} />
  <span>Synchronizovať nastavenia cez účet Chrome</span>
</label>
<p class="hint">
  Synchronizujú sa skupiny, rozloženie, widgety, pozadie (okrem vlastného obrázka) a úlohy. Bookmarky synchronizuje
  Chrome sám. Náhľady stránok zostanú na každom zariadení zvlášť. Ak iné zariadenie už má synchronizované nastavenia,
  použijú sa tie.
</p>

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
