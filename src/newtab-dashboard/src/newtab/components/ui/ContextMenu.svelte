<script lang="ts">
  import { ui } from '$lib/state.svelte';

  let el: HTMLDivElement | undefined = $state();
  let pos = $state({ x: 0, y: 0 });

  $effect(() => {
    const menu = ui.menu;
    if (!menu || !el) return;
    const rect = el.getBoundingClientRect();
    pos = {
      x: Math.min(menu.x, window.innerWidth - rect.width - 8),
      y: Math.min(menu.y, window.innerHeight - rect.height - 8),
    };
  });

  function close() {
    ui.menu = null;
  }
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && close()} onresize={close} />

{#if ui.menu}
  <div class="backdrop" onclick={close} oncontextmenu={(e) => (e.preventDefault(), close())} role="presentation"></div>
  <div bind:this={el} class="glass menu" style:left="{pos.x}px" style:top="{pos.y}px" role="menu">
    {#each ui.menu.items as item (item.label)}
      <button
        role="menuitem"
        class:danger={item.danger}
        onclick={() => {
          close();
          item.run();
        }}>{item.label}</button
      >
    {/each}
  </div>
{/if}

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 900;
  }
  .menu {
    position: fixed;
    z-index: 901;
    min-width: 200px;
    padding: 6px;
    display: grid;
    background: var(--panel-solid);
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
