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
    glow,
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
    /** A soft colored light in the top right corner, e.g. the weather. A CSS color or a color token. */
    glow?: string;
  } = $props();

  const style = $derived(
    vars || glow
      ? Object.entries({ ...vars, ...(glow ? { '--panel-glow': glow } : {}) })
          .map(([k, v]) => `${k}: ${v}`)
          .join('; ')
      : undefined,
  );
</script>

<section class="panel" class:glass={!bare} class:bare class:highlight class:colored={!!vars} class:glow={!!glow} aria-label={title} {style} {...drop}>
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
    padding: calc(6px * var(--s)) 6px 0 calc(14px * var(--s));
    min-height: calc(32px * var(--s));
  }
  .actions :global(.icon-btn) {
    width: var(--icon-btn);
    height: var(--icon-btn);
  }
  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex: none;
    background: var(--accent);
    box-shadow: 0 0 0 3px rgb(var(--accent-rgb) / 0.22);
  }
  /* A colored group: a soft glow of its color at the top edge. */
  .panel.colored {
    background:
      radial-gradient(140% 90% at 0% 0%, rgb(var(--accent-rgb) / var(--group-glow)), transparent 65%),
      var(--noise),
      var(--glass-bg);
  }
  .panel.glow {
    background:
      radial-gradient(110% 85% at 100% 0%, color-mix(in srgb, var(--panel-glow) 30%, transparent), transparent 65%),
      var(--noise),
      var(--glass-bg);
  }
  h3 {
    /* The title stays whole. The subtitle gets shorter first. */
    flex: none;
    max-width: 60%;
    margin: 0;
    font-size: 0.82rem;
    font-weight: 600;
    letter-spacing: 0.01em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .sub {
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    color: var(--text-muted);
    font-size: 0.8rem;
    font-variant-numeric: tabular-nums;
  }
  .actions {
    margin-left: auto;
    display: flex;
    gap: 2px;
    /* Min. 26 px: above the WCAG 24 px target size also at the smallest interface size. */
    --icon-btn: max(26px, calc(28px * var(--s)));
  }
  .content {
    flex: 1;
    min-height: 0;
    overflow: auto;
    padding: calc(4px * var(--s)) calc(14px * var(--s)) calc(10px * var(--s));
    --fade: 20px;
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
