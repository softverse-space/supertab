<script lang="ts">
  import { settings, ui } from '$lib/state.svelte';
  import BookmarkGroup from './groups/BookmarkGroup.svelte';
  import { WIDGET_COMPONENTS } from './widgets/registry';
</script>

{#if settings.value.items.length === 0}
  <div class="glass empty">
    <p>Dashboard je prázdny.</p>
    <button class="btn" onclick={() => (ui.settingsOpen = true)}>Pripnúť priečinok z bookmarkov</button>
  </div>
{/if}

<div class="grid">
  {#each settings.value.items as item (item.id)}
    <div
      class="cell"
      style:grid-column="{item.grid.x + 1} / span {item.grid.w}"
      style:grid-row="{item.grid.y + 1} / span {item.grid.h}"
    >
      {#if item.kind === 'group'}
        <BookmarkGroup {item} />
      {:else}
        {@const Widget = WIDGET_COMPONENTS[item.widget]}
        {#if Widget}<Widget />{/if}
      {/if}
    </div>
  {/each}
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(12, 1fr);
    grid-auto-rows: 80px;
    gap: 12px;
  }
  .cell {
    min-width: 0;
    min-height: 0;
  }
  .empty {
    padding: 24px;
    text-align: center;
    margin-bottom: 12px;
  }
  @media (max-width: 760px) {
    .grid {
      grid-template-columns: 1fr;
    }
    .cell {
      grid-column: 1 !important;
      grid-row: auto / span 4 !important;
    }
  }
</style>
