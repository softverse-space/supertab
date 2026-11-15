<script lang="ts">
  let {
    label,
    hint,
    checked,
    disabled = false,
    onchange,
  }: {
    label: string;
    hint?: string;
    checked: boolean;
    disabled?: boolean;
    onchange: (event: Event) => void;
  } = $props();
</script>

<label class="toggle" class:disabled>
  <span class="text">
    <span class="label">{label}</span>
    {#if hint}<span class="hint">{hint}</span>{/if}
  </span>
  <input type="checkbox" role="switch" {checked} {disabled} {onchange} />
</label>

<style>
  .toggle {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 0.85rem;
    cursor: pointer;
  }
  .toggle.disabled {
    cursor: default;
    opacity: 0.6;
  }
  .text {
    display: grid;
    gap: 0.25rem;
  }
  .label {
    font-size: 0.88rem;
    font-weight: 500;
  }
  .hint {
    color: var(--text-muted);
    font-size: 0.8rem;
    line-height: 1.4;
  }
  input {
    flex: none;
    appearance: none;
    position: relative;
    width: 2.4rem;
    height: 1.35rem;
    margin: 0.05rem 0 0;
    border-radius: 999px;
    background: var(--surface-strong);
    border: 1px solid var(--card-border);
    cursor: inherit;
    transition: background 0.18s;
  }
  input::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 0.15rem;
    width: 1rem;
    height: 1rem;
    border-radius: 50%;
    background: var(--text-muted);
    transform: translateY(-50%);
    transition:
      left 0.18s,
      background 0.18s;
  }
  input:checked {
    background: var(--accent);
    border-color: transparent;
  }
  input:checked::after {
    left: calc(100% - 1.15rem);
    background: var(--accent-contrast);
  }
</style>
