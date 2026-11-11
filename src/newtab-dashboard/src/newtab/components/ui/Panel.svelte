<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    title,
    subtitle,
    actions,
    children,
    ondragover,
    ondrop,
    highlight = false,
  }: {
    title: string;
    subtitle?: string;
    actions?: Snippet;
    children: Snippet;
    ondragover?: (e: DragEvent) => void;
    ondrop?: (e: DragEvent) => void;
    highlight?: boolean;
  } = $props();
</script>

<section class="glass panel" class:highlight {ondragover} {ondrop} aria-label={title}>
  <header>
    <h3 title={title}>{title}</h3>
    {#if subtitle}<span class="muted">{subtitle}</span>{/if}
    <div class="actions">{@render actions?.()}</div>
  </header>
  <div class="content">{@render children()}</div>
</section>

<style>
  .panel {
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    transition: box-shadow 0.15s;
  }
  .panel.highlight {
    box-shadow: 0 0 0 2px var(--accent);
  }
  header {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 14px 14px 6px 18px;
    min-height: 44px;
  }
  h3 {
    margin: 0;
    font-size: 0.9rem;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .muted {
    color: var(--text-muted);
    font-size: 0.8rem;
  }
  .actions {
    margin-left: auto;
    display: flex;
    gap: 2px;
  }
  .content {
    flex: 1;
    overflow: auto;
    padding: 6px 18px 18px;
  }
</style>
