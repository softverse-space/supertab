<script lang="ts">
  import type { Component, Snippet } from 'svelte';

  let {
    title,
    icon: Icon,
    hint,
    children,
  }: {
    title: string;
    icon?: Component<{ size?: number }>;
    /** Short text under the title. */
    hint?: string;
    children: Snippet;
  } = $props();
</script>

<section class="section">
  <header>
    {#if Icon}<span class="badge"><Icon size={16} /></span>{/if}
    <div>
      <h3>{title}</h3>
      {#if hint}<p class="hint">{hint}</p>{/if}
    </div>
  </header>
  <div class="body">
    {@render children()}
  </div>
</section>

<style>
  .section {
    background: var(--surface);
    border: 1px solid var(--card-border);
    border-radius: 1rem;
    padding: 0.9rem 1rem 1rem;
  }
  header {
    display: flex;
    align-items: flex-start;
    gap: 0.65rem;
    margin-bottom: 0.85rem;
  }
  .badge {
    flex: none;
    display: grid;
    place-items: center;
    width: 1.9rem;
    height: 1.9rem;
    border-radius: 0.6rem;
    background: rgb(var(--accent-rgb) / 0.16);
    color: var(--accent);
  }
  h3 {
    margin: 0;
    font-size: 0.95rem;
    font-weight: 600;
    line-height: 1.9rem;
  }
  .hint {
    margin: 0 0 0.1rem;
    color: var(--text-muted);
    font-size: 0.8rem;
    line-height: 1.4;
  }
  header:has(.hint) h3 {
    line-height: 1.3;
    margin-top: 0.1rem;
  }
  .body > :global(:last-child) {
    margin-bottom: 0;
  }
</style>
