<script lang="ts">
  import { t } from '$lib/i18n';
  import Ban from '@lucide/svelte/icons/ban';
  import Check from '@lucide/svelte/icons/check';
  import { tick } from 'svelte';
  import { GROUP_COLORS } from '$lib/colors';
  import { ui } from '$lib/state.svelte';

  // Popover: stays above modal dialogs (top layer). Same behavior as ContextMenu.
  let el: HTMLDivElement | undefined = $state();
  let pos = $state({ x: 0, y: 0 });

  $effect(() => {
    const picker = ui.colorPicker;
    if (!el) return;
    if (!picker) {
      if (el.matches(':popover-open')) el.hidePopover();
      return;
    }
    pos = { x: picker.x, y: picker.y };
    if (!el.matches(':popover-open')) el.showPopover();
    void tick().then(() => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      pos = {
        x: Math.max(8, Math.min(picker.x, window.innerWidth - r.width - 8)),
        y: Math.max(8, Math.min(picker.y, window.innerHeight - r.height - 8)),
      };
      el.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();
    });
  });

  function choose(color: string | undefined) {
    ui.colorPicker?.pick(color);
    ui.colorPicker = null;
  }

  function onPointerDown(e: PointerEvent) {
    if (ui.colorPicker && el && !el.contains(e.target as Node)) ui.colorPicker = null;
  }
</script>

<svelte:window
  onpointerdowncapture={onPointerDown}
  onkeydown={(e) => e.key === 'Escape' && ui.colorPicker && (e.preventDefault(), (ui.colorPicker = null))}
  onresize={() => (ui.colorPicker = null)}
/>

<div bind:this={el} popover="manual" class="picker" style:left="{pos.x}px" style:top="{pos.y}px">
  <div class="heading">{t.groups.color}</div>
  <div class="swatches" role="radiogroup" aria-label={t.groups.color}>
    <button
      role="radio"
      class="swatch none"
      aria-checked={!ui.colorPicker?.value}
      title={t.groups.noColor}
      aria-label={t.groups.noColor}
      onclick={() => choose(undefined)}><Ban size={14} /></button
    >
    {#each GROUP_COLORS as c (c.id)}
      <button
        role="radio"
        class="swatch"
        style:--c="hsl({c.hs.h} {c.hs.s}% 52%)"
        aria-checked={ui.colorPicker?.value === c.id}
        title={c.label}
        aria-label={c.label}
        onclick={() => choose(c.id)}
        >{#if ui.colorPicker?.value === c.id}<Check size={14} strokeWidth={3} />{/if}</button
      >
    {/each}
  </div>
</div>

<style>
  .picker {
    position: fixed;
    inset: auto;
    margin: 0;
    width: 228px;
    padding: 12px;
    border: 1px solid var(--glass-border);
    border-radius: 16px;
    color: var(--text);
    background: var(--noise), var(--panel-solid);
    box-shadow:
      0 20px 50px rgb(0 0 0 / 0.3),
      0 3px 10px rgb(0 0 0 / 0.18);
  }
  .heading {
    font-size: 0.8rem;
    color: var(--text-muted);
    margin: 0 2px 10px;
  }
  .swatches {
    display: grid;
    grid-template-columns: repeat(6, 28px);
    gap: 8px;
  }
  .swatch {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 0;
    padding: 0;
    display: grid;
    place-items: center;
    cursor: pointer;
    color: var(--on-media);
    background: var(--c);
    box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.12);
    transition: transform 0.12s;
  }
  .swatch:hover {
    transform: scale(1.1);
  }
  .swatch.none {
    background: var(--surface-strong);
    color: var(--text-muted);
  }
  .swatch[aria-checked='true'] {
    box-shadow:
      0 0 0 2px var(--panel-solid),
      0 0 0 4px var(--accent);
  }
</style>
