<script lang="ts">
  import { intlLocale, t } from '$lib/i18n';
  import { getPreview, type PreviewRecord } from '$lib/previews';
  import { ui } from '$lib/state.svelte';
  import { hostname } from '$lib/url';

  // Popover: stays above modal dialogs (top layer).
  let el: HTMLDivElement | undefined = $state();
  let record = $state<PreviewRecord | undefined>();
  let src = $state<string | undefined>();
  let pos = $state({ x: 0, y: 0 });

  const WIDTH = 440;
  const dateFmt = new Intl.DateTimeFormat(intlLocale, { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  $effect(() => {
    const hover = ui.hover;
    if (!el) return;
    if (!hover) {
      if (el.matches(':popover-open')) el.hidePopover();
      return;
    }
    let objectUrl: string | undefined;
    let cancelled = false;
    void getPreview(hover.url).then((r) => {
      if (cancelled || !r || !el) return;
      record = r;
      objectUrl = URL.createObjectURL(r.blob);
      src = objectUrl;
      // Right of the tile when there is room, else left. Never outside the window.
      const { rect } = hover;
      const height = WIDTH * 0.625 + 72;
      const right = rect.right + 12 + WIDTH < window.innerWidth;
      pos = {
        x: right ? rect.right + 12 : Math.max(8, rect.left - 12 - WIDTH),
        y: Math.max(8, Math.min(rect.top, window.innerHeight - height - 8)),
      };
      if (!el.matches(':popover-open')) el.showPopover();
    });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  });
</script>

<svelte:window onscroll={() => (ui.hover = null)} onblur={() => (ui.hover = null)} />

<div bind:this={el} popover="manual" class="preview" style:left="{pos.x}px" style:top="{pos.y}px" style:width="{WIDTH}px">
  {#if ui.hover && src}
    <img {src} alt="" />
    <div class="meta">
      <div class="title">{ui.hover.title || hostname(ui.hover.url)}</div>
      <div class="url">{ui.hover.url}</div>
      {#if record}
        <div class="source">
          {record.source === 'og' ? t.previews.pageImage : t.previews.screenshot} · {dateFmt.format(record.capturedAt)}
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .preview {
    position: fixed;
    inset: auto;
    margin: 0;
    padding: 0;
    border: 1px solid var(--glass-border);
    border-radius: 16px;
    overflow: hidden;
    color: var(--text);
    background: var(--panel-solid);
    box-shadow:
      0 24px 60px rgb(0 0 0 / 0.35),
      0 4px 12px rgb(0 0 0 / 0.2);
    pointer-events: none;
  }
  .preview:popover-open {
    display: block;
    animation: pop 0.16s ease-out;
  }
  @keyframes pop {
    from {
      opacity: 0;
      transform: scale(0.97);
    }
  }
  img {
    display: block;
    width: 100%;
    aspect-ratio: 16 / 10;
    object-fit: cover;
    object-position: top;
  }
  .meta {
    padding: 10px 14px 12px;
    display: grid;
    gap: 2px;
  }
  .title {
    font-weight: 600;
    font-size: 0.9rem;
  }
  .url,
  .source {
    font-size: var(--fs-xs);
    color: var(--text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>
