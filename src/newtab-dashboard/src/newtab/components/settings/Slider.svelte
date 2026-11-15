<script lang="ts">
  let {
    label,
    value,
    min,
    max,
    step,
    format,
    oninput,
  }: {
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    format: (v: number) => string;
    oninput: (value: number) => void;
  } = $props();
</script>

<label class="slider">
  <span class="head">
    <span>{label}</span>
    <output>{format(value)}</output>
  </span>
  <input type="range" {min} {max} {step} {value} oninput={(e) => oninput(Number(e.currentTarget.value))} />
</label>

<style>
  .slider {
    display: grid;
    gap: 0.2rem;
    margin-bottom: 0.6rem;
    font-size: 0.85rem;
  }
  .head {
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    color: var(--text-muted);
  }
  output {
    color: var(--text);
    font-variant-numeric: tabular-nums;
  }
</style>
