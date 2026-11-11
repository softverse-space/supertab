<script lang="ts">
  import { toasts } from '$lib/state.svelte';
</script>

<div class="toasts" aria-live="polite">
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
      <button class="icon-btn" aria-label="Zavrieť" onclick={() => toasts.dismiss(toast.id)}>✕</button>
    </div>
  {/each}
</div>

<style>
  .toasts {
    position: fixed;
    left: 50%;
    bottom: 24px;
    transform: translateX(-50%);
    display: grid;
    gap: 8px;
    z-index: 1000;
  }
  .toast {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 8px 8px 16px;
    background: var(--panel-solid);
  }
</style>
