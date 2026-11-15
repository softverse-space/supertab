<script lang="ts">
  import { setHeaderLayout } from '$lib/actions';
  import { t } from '$lib/i18n';
  import type { HeaderLayout } from '$lib/settings';
  import { settings } from '$lib/state.svelte';

  const LAYOUTS: { value: HeaderLayout; label: string; hint: string }[] = [
    { value: 'corner', label: t.header.corner, hint: t.header.cornerHint },
    { value: 'inline', label: t.header.inline, hint: t.header.inlineHint },
    { value: 'bar', label: t.header.bar, hint: t.header.barHint },
    { value: 'widgets', label: t.header.widgets, hint: t.header.widgetsHint },
  ];

  const current = $derived(LAYOUTS.find((l) => l.value === settings.value.header.layout) ?? LAYOUTS[0]!);
</script>

<div class="layouts" role="radiogroup" aria-label={t.header.title}>
  {#each LAYOUTS as layout (layout.value)}
    <button
      role="radio"
      aria-checked={current.value === layout.value}
      class:active={current.value === layout.value}
      onclick={() => setHeaderLayout(layout.value)}
    >
      <span class="sketch {layout.value}" aria-hidden="true"><i class="c"></i><i class="s"></i></span>
      {layout.label}
    </button>
  {/each}
</div>
<p class="hint">{current.hint}</p>

<style>
  .layouts {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0.5rem;
  }
  button {
    display: grid;
    justify-items: center;
    gap: 0.4rem;
    padding: 0.5rem 0.4rem 0.45rem;
    border-radius: var(--tile-radius);
    border: 1px solid var(--card-border);
    background: var(--surface);
    color: var(--text-muted);
    font: inherit;
    font-size: 0.8rem;
    cursor: pointer;
  }
  button:hover {
    background: var(--hover);
  }
  button.active {
    color: var(--text);
    border-color: var(--accent);
    box-shadow: 0 0 0 1px var(--accent);
  }
  /* A small sketch of the layout: c = clock, s = search. */
  .sketch {
    position: relative;
    width: 100%;
    height: 2.4rem;
    border-radius: 0.4rem;
    background: var(--surface-strong);
  }
  .sketch i {
    position: absolute;
    border-radius: 999px;
    background: var(--text-muted);
  }
  .sketch .s {
    height: 0.3rem;
    width: 40%;
    left: 30%;
    top: 0.4rem;
    opacity: 0.6;
  }
  .corner .c {
    left: 0.35rem;
    top: 0.35rem;
    width: 22%;
    height: 0.65rem;
    border-radius: 0.15rem;
  }
  .inline .c {
    left: 32%;
    width: 36%;
    top: 0.35rem;
    height: 0.6rem;
    border-radius: 0.15rem;
  }
  .inline .s {
    top: 1.25rem;
  }
  .bar .c {
    left: 0.35rem;
    top: 0.4rem;
    width: 18%;
    height: 0.3rem;
  }
  .widgets .c {
    right: 0.35rem;
    bottom: 0.35rem;
    width: 30%;
    height: 0.9rem;
    border-radius: 0.2rem;
    opacity: 0.8;
  }
  .widgets .s {
    left: 0.35rem;
    top: auto;
    bottom: 0.35rem;
    width: 50%;
  }
  .hint {
    margin: 0.55rem 0 0;
    font-size: 0.8rem;
    color: var(--text-muted);
  }
</style>
