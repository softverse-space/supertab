<script lang="ts">
  import { t } from '$lib/i18n';
  import X from '@lucide/svelte/icons/x';
  import type { Snippet } from 'svelte';

  let {
    open,
    title,
    onclose,
    wide = false,
    header,
    children,
  }: {
    open: boolean;
    title: string;
    onclose: () => void;
    wide?: boolean;
    header?: Snippet;
    children: Snippet;
  } = $props();

  let el: HTMLDialogElement | undefined = $state();

  $effect(() => {
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  });
</script>

<dialog
  bind:this={el}
  class="glass dialog"
  class:wide
  onclose={() => open && onclose()}
  onclick={(e) => e.target === el && onclose()}
>
  {#if open}
    <header>
      {#if header}{@render header()}{:else}<h2>{title}</h2>{/if}
      <button class="icon-btn" onclick={onclose} aria-label={t.common.close}><X size={18} /></button>
    </header>
    <div class="body">{@render children()}</div>
  {/if}
</dialog>

<style>
  dialog {
    color: inherit;
    padding: 0;
    width: min(440px, calc(100vw - 32px));
    max-height: calc(100vh - 64px);
    background: var(--panel-solid);
  }
  dialog.wide {
    width: min(960px, calc(100vw - 32px));
  }
  dialog::backdrop {
    background: var(--scrim, rgb(0 0 0 / 0.45));
    backdrop-filter: blur(4px);
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 16px 20px 8px;
  }
  header :global(h2) {
    margin: 0;
    font-size: 1.1rem;
  }
  .body {
    padding: 8px 20px 20px;
    overflow: auto;
    max-height: calc(100vh - 140px);
  }
</style>
