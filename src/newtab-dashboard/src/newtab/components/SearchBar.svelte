<script lang="ts">
  import { search, type SearchTarget } from '$lib/search';

  let query = $state('');
  let target = $state<SearchTarget>('default');

  function onSubmit(event: SubmitEvent) {
    event.preventDefault();
    void search(query, target);
  }
</script>

<form class="glass search" onsubmit={onSubmit}>
  <select bind:value={target} aria-label="Vyhľadávač">
    <option value="default">Google</option>
    <option value="youtube">YouTube</option>
  </select>
  <input bind:value={query} type="search" placeholder="Hľadať…" aria-label="Hľadaný výraz" />
</form>

<style>
  .search {
    display: flex;
    gap: 8px;
    padding: 6px 8px;
    border-radius: 999px;
  }
  select,
  input {
    background: transparent;
    border: 0;
    color: inherit;
    font: inherit;
    outline: none;
  }
  input {
    flex: 1;
    padding: 8px;
  }
</style>
