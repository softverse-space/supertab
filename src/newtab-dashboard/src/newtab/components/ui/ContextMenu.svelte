<script lang="ts">
  import { tick } from 'svelte';
  import { ui } from '$lib/state.svelte';

  // Rendered as a popover so it stays above modal dialogs (top layer).
  let el: HTMLDivElement | undefined = $state();
  let pos = $state({ x: 0, y: 0 });

  $effect(() => {
    const menu = ui.menu;
    if (!el) return;
    if (!menu) {
      if (el.matches(':popover-open')) el.hidePopover();
      return;
    }
    pos = { x: menu.x, y: menu.y };
    if (!el.matches(':popover-open')) el.showPopover();
    void tick().then(() => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      pos = {
        x: Math.max(8, Math.min(menu.x, window.innerWidth - rect.width - 8)),
        y: Math.max(8, Math.min(menu.y, window.innerHeight - rect.height - 8)),
      };
      el.querySelector('button')?.focus();
    });
  });

  // Manual popover: "auto" would close on the pointerup of the same right click.
  function onPointerDown(e: PointerEvent) {
    if (ui.menu && el && !el.contains(e.target as Node)) ui.menu = null;
  }
</script>

<svelte:window
  onpointerdowncapture={onPointerDown}
  onkeydown={(e) => e.key === 'Escape' && ui.menu && (e.preventDefault(), (ui.menu = null))}
  onresize={() => (ui.menu = null)}
/>

<div
  bind:this={el}
  popover="manual"
  class="glass menu"
  style:left="{pos.x}px"
  style:top="{pos.y}px"
  role="menu"
>
  {#each ui.menu?.items ?? [] as item (item.label)}
    <button
      role="menuitem"
      class:danger={item.danger}
      onclick={() => {
        ui.menu = null;
        item.run();
      }}>{item.label}</button
    >
  {/each}
</div>

<style>
  .menu {
    position: fixed;
    inset: auto;
    margin: 0;
    min-width: 210px;
    padding: 6px;
    background: var(--panel-solid);
    color: var(--text);
  }
  .menu:popover-open {
    display: grid;
  }
  button {
    text-align: left;
    background: none;
    border: 0;
    color: inherit;
    font: inherit;
    padding: 8px 12px;
    border-radius: 8px;
    cursor: pointer;
  }
  button:hover,
  button:focus-visible {
    background: var(--hover);
    outline: none;
  }
  .danger {
    color: var(--danger);
  }
</style>
