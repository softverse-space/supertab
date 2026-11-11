<script lang="ts">
  import type { Snippet } from 'svelte';
  import { scrollFade } from './scrollFade';

  let {
    title,
    subtitle,
    actions,
    children,
    bare = false,
    drop,
    highlight = false,
    vars,
  }: {
    title: string;
    subtitle?: string;
    actions?: Snippet;
    children: Snippet;
    /** Without the header: content only (e.g. Top Sites). */
    bare?: boolean;
    /** Drag & drop handlers for the whole panel, including the header. */
    drop?: { ondragover: (e: DragEvent) => void; ondragleave: (e: DragEvent) => void; ondrop: (e: DragEvent) => void };
    highlight?: boolean;
    /** CSS variables for this panel only, e.g. the color of a group. */
    vars?: Record<string, string>;
  } = $props();

  const style = $derived(vars ? Object.entries(vars).map(([k, v]) => `${k}: ${v}`).join('; ') : undefined);
</script>

<section class="panel" class:glass={!bare} class:bare class:highlight class:colored={!!vars} aria-label={title} {style} {...drop}>
  {#if !bare}
    <header>
      {#if vars}<span class="dot" aria-hidden="true"></span>{/if}
      <h3 title={title}>{title}</h3>
      {#if subtitle}<span class="sub">{subtitle}</span>{/if}
      <div class="actions">{@render actions?.()}</div>
    </header>
  {/if}
  <div class="content" class:bare use:scrollFade>{@render children()}</div>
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
    box-shadow:
      var(--glass-highlight),
      var(--panel-shadow),
      0 0 0 2px var(--accent);
  }
  header {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: calc(12px * var(--s)) 10px calc(2px * var(--s)) calc(16px * var(--s));
    min-height: calc(40px * var(--s));
  }
  .dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    flex: none;
    background: var(--accent);
    box-shadow: 0 0 0 3px rgb(var(--accent-rgb) / 0.22);
  }
  /* A colored group: a soft glow of its color at the top edge. */
  .panel.colored {
    background:
      radial-gradient(140% 90% at 0% 0%, rgb(var(--accent-rgb) / 0.3), transparent 65%),
      var(--noise),
      var(--glass-bg);
  }
  h3 {
    margin: 0;
    font-size: 0.875rem;
    font-weight: 600;
    letter-spacing: 0.01em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .sub {
    color: var(--text-muted);
    font-size: 0.8rem;
    font-variant-numeric: tabular-nums;
  }
  .actions {
    margin-left: auto;
    display: flex;
    gap: 2px;
    opacity: 0.75;
    transition: opacity 0.15s;
  }
  .panel:hover .actions,
  .actions:focus-within {
    opacity: 1;
  }
  .content {
    flex: 1;
    min-height: 0;
    overflow: auto;
    padding: calc(6px * var(--s)) calc(16px * var(--s)) calc(16px * var(--s));
    --fade: 24px;
  }
  .content.bare {
    padding: 0 4px;
    display: grid;
    align-content: center;
  }
  .content:global(.fade-bottom) {
    mask-image: linear-gradient(to bottom, #000 calc(100% - var(--fade)), transparent);
  }
  .content:global(.fade-top) {
    mask-image: linear-gradient(to bottom, transparent, #000 var(--fade));
  }
  .content:global(.fade-top.fade-bottom) {
    mask-image: linear-gradient(to bottom, transparent, #000 var(--fade), #000 calc(100% - var(--fade)), transparent);
  }
</style>
