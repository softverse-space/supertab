<script lang="ts">
  import Favicon from './ui/Favicon.svelte';
  import Search from '@lucide/svelte/icons/search';
  import X from '@lucide/svelte/icons/x';
  import { search, type SearchTarget } from '$lib/search';

  let query = $state('');
  let target = $state<SearchTarget>('default');
  let input: HTMLInputElement | undefined = $state();

  const ENGINES: { id: SearchTarget; label: string; site: string; placeholder: string }[] = [
    { id: 'default', label: 'Google', site: 'https://www.google.com', placeholder: 'Hľadať v Google alebo zadať URL' },
    { id: 'youtube', label: 'YouTube', site: 'https://www.youtube.com', placeholder: 'Hľadať na YouTube' },
  ];
  const engine = $derived(ENGINES.find((e) => e.id === target)!);

  function onSubmit(event: SubmitEvent) {
    event.preventDefault();
    void search(query, target);
  }

  function choose(id: SearchTarget) {
    target = id;
    input?.focus();
  }
</script>

<form class="search" onsubmit={onSubmit} role="search">
  <span class="lead" aria-hidden="true"><Search size={20} strokeWidth={2} /></span>
  <!-- svelte-ignore a11y_autofocus -->
  <input
    bind:this={input}
    bind:value={query}
    type="text"
    autofocus
    autocomplete="off"
    spellcheck="false"
    placeholder={engine.placeholder}
    aria-label={engine.placeholder}
  />
  {#if query}
    <button type="button" class="icon-btn" aria-label="Vymazať" onclick={() => ((query = ''), input?.focus())}>
      <X size={18} />
    </button>
    <span class="divider" aria-hidden="true"></span>
  {/if}
  <div class="engines" role="radiogroup" aria-label="Vyhľadávač">
    {#each ENGINES as e (e.id)}
      <button
        type="button"
        role="radio"
        aria-checked={target === e.id}
        class:active={target === e.id}
        title={e.label}
        aria-label={e.label}
        onclick={() => choose(e.id)}
      >
        <Favicon url={e.site} size={18} />
      </button>
    {/each}
  </div>
</form>

<style>
  .search {
    display: flex;
    align-items: center;
    gap: 4px;
    height: calc(46px * var(--s));
    padding: 0 6px 0 16px;
    border-radius: 999px;
    background: var(--noise), var(--search-bg);
    border: 1px solid var(--glass-border);
    backdrop-filter: blur(24px) saturate(140%);
    box-shadow: var(--glass-highlight), var(--card-shadow);
    transition: box-shadow 0.2s;
  }
  .search:focus-within {
    box-shadow:
      var(--glass-highlight),
      var(--panel-shadow),
      0 0 0 2px rgb(var(--accent-rgb) / 0.55);
  }
  .lead {
    display: grid;
    color: var(--text-muted);
    margin-right: 8px;
  }
  input {
    flex: 1;
    min-width: 0;
    height: 100%;
    background: transparent;
    border: 0;
    color: var(--text);
    font: inherit;
    font-size: 1rem;
    outline: none;
  }
  input::placeholder {
    color: var(--text-muted);
  }
  .divider {
    width: 1px;
    height: 24px;
    background: var(--card-border-hover);
    margin: 0 4px;
  }
  .engines {
    display: flex;
    gap: 2px;
  }
  .engines button {
    width: calc(36px * var(--s));
    height: calc(36px * var(--s));
    border-radius: 999px;
    border: 0;
    background: none;
    display: grid;
    place-items: center;
    cursor: pointer;
    opacity: 0.5;
    filter: grayscale(0.6);
    transition:
      opacity 0.15s,
      background 0.15s,
      filter 0.15s;
  }
  .engines button:hover {
    opacity: 0.9;
    background: var(--hover);
  }
  .engines button.active {
    opacity: 1;
    filter: none;
    background: var(--surface-strong);
  }
</style>
