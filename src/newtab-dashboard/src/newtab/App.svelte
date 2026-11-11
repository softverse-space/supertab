<script lang="ts">
  import Clock from './components/Clock.svelte';
  import SearchBar from './components/SearchBar.svelte';
</script>

<main>
  <SearchBar />
  <Clock />
  <section class="glass placeholder">
    <p>Tu budú pripnuté skupiny bookmarkov (fáza 1).</p>
  </section>
</main>

<style>
  main {
    max-width: 1100px;
    margin: 0 auto;
    padding: 48px 16px;
    display: grid;
    gap: 24px;
  }

  .placeholder {
    padding: 24px;
    color: var(--text-muted);
  }
</style>
