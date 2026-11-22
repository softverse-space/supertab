<script lang="ts">
  import { tick } from 'svelte';
  import { ui } from '$lib/state.svelte';

  // Rendered as a popover so it stays above modal dialogs (top layer).
  let el: HTMLDivElement | undefined = $state();
  let pos = $state({ x: 0, y: 0 });
  /** The element that had the focus before the menu opened. The focus goes back to it on close. */
  let opener: HTMLElement | null = null;

  $effect(() => {
    const menu = ui.menu;
    if (!el) return;
    if (!menu) {
      if (el.matches(':popover-open')) {
        // Only when the focus is still in the menu: an action can open a dialog that takes the focus.
        const restore = el.contains(document.activeElement) || document.activeElement === document.body;
        el.hidePopover();
        if (restore && opener?.isConnected) opener.focus();
      }
      opener = null;
      return;
    }
    pos = { x: menu.x, y: menu.y };
    if (!el.matches(':popover-open')) {
      opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      el.showPopover();
    }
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

  /** Arrow keys, Home and End move between the items (menu keyboard pattern). Tab closes the menu. */
  function onKeyDown(e: KeyboardEvent) {
    if (!el) return;
    if (e.key === 'Tab') {
      ui.menu = null;
      return;
    }
    const items = [...el.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')];
    if (items.length === 0) return;
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    const n = items.length;
    const next =
      e.key === 'ArrowDown' ? (i + 1) % n
      : e.key === 'ArrowUp' ? (i - 1 + n) % n
      : e.key === 'Home' ? 0
      : e.key === 'End' ? n - 1
      : -1;
    if (next < 0) return;
    e.preventDefault();
    items[next]?.focus();
  }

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
  tabindex="-1"
  onkeydown={onKeyDown}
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
