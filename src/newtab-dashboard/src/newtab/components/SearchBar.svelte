<script lang="ts">
  import { search, type SearchTarget } from '$lib/search';

  let query = $state('');
  let target = $state<SearchTarget>('default');

  function onSubmit(event: SubmitEvent) {
    event.preventDefault();
    void search(query, target);
  }
</script>

<form class="glass search" onsubmit={onSubmit} role="search">
  <div class="targets" role="radiogroup" aria-label="Vyhľadávač">
    <button type="button" role="radio" aria-checked={target === 'default'} class:active={target === 'default'} onclick={() => (target = 'default')}>Google</button>
    <button type="button" role="radio" aria-checked={target === 'youtube'} class:active={target === 'youtube'} onclick={() => (target = 'youtube')}>YouTube</button>
  </div>
  <!-- svelte-ignore a11y_autofocus -->
  <input
    bind:value={query}
    type="search"
    autofocus
    placeholder={target === 'youtube' ? 'Hľadať na YouTube…' : 'Hľadať na webe…'}
    aria-label="Hľadaný výraz"
  />
</form>

<style>
  .search {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 6px 6px 8px;
    border-radius: 999px;
  }
  .targets {
    display: flex;
    gap: 2px;
    background: var(--surface-strong);
    border-radius: 999px;
    padding: 3px;
  }
  .targets button {
    background: none;
    border: 0;
    color: var(--text-muted);
    font: inherit;
    font-size: 0.82rem;
    padding: 5px 12px;
    border-radius: 999px;
    cursor: pointer;
  }
  .targets button.active {
    background: var(--btn-bg-hover);
    color: var(--text);
  }
  input {
    flex: 1;
    min-width: 0;
    background: transparent;
    border: 0;
    color: inherit;
    font: inherit;
    font-size: 1rem;
    padding: 8px;
    outline: none;
  }
</style>
