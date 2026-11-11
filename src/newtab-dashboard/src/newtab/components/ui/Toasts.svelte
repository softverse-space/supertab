<script lang="ts">
  import { t } from '$lib/i18n';
  import X from '@lucide/svelte/icons/x';
  import { toasts } from '$lib/state.svelte';

  // Popover keeps toasts above modal dialogs (top layer).
  let el: HTMLDivElement | undefined = $state();

  $effect(() => {
    const count = toasts.items.length;
    if (!el) return;
    if (el.matches(':popover-open')) el.hidePopover();
    if (count > 0) el.showPopover();
  });
</script>

<div bind:this={el} popover="manual" class="toasts" aria-live="polite">
  {#each toasts.items as toast (toast.id)}
    <div class="glass toast">
      <span>{toast.message}</span>
      {#if toast.action}
        <button
          class="btn"
          onclick={() => {
            toast.action?.run();
            toasts.dismiss(toast.id);
          }}>{toast.action.label}</button
        >
      {/if}
      <button class="icon-btn" aria-label={t.common.close} onclick={() => toasts.dismiss(toast.id)}><X size={16} /></button>
    </div>
  {/each}
</div>

<style>
  .toasts {
    position: fixed;
    inset: auto auto 24px 50%;
    transform: translateX(-50%);
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    color: var(--text);
    overflow: visible;
  }
  .toasts:popover-open {
    display: grid;
    gap: 8px;
  }
  .toast {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 8px 8px 16px;
    background: var(--panel-solid);
    max-width: min(560px, calc(100vw - 32px));
  }
</style>
