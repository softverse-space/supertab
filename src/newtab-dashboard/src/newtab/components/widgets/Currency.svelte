<script lang="ts">
  import { intlLocale, t } from '$lib/i18n';
  import ArrowLeftRight from '@lucide/svelte/icons/arrow-left-right';
  import { convert, getRates, type Rates } from '$lib/currency';
  import { settings } from '$lib/state.svelte';
  import Panel from '../ui/Panel.svelte';

  let rates = $state<Rates | undefined>();
  let error = $state('');
  let amount = $state(1);
  let from = $state('EUR');
  let to = $state('CZK');

  $effect(() => {
    getRates().then(
      (r) => (rates = r),
      () => (error = t.currency.loadFailed),
    );
  });

  const codes = $derived(rates ? Object.keys(rates.rates).sort() : []);
  const result = $derived(rates ? convert(amount, from, to, rates.rates) : undefined);
  const fmt = new Intl.NumberFormat(intlLocale, { maximumFractionDigits: 4 });

  function swap() {
    [from, to] = [to, from];
  }
</script>

<Panel title={t.widgets.currency} subtitle={rates ? `ECB, ${new Date(rates.date).toLocaleDateString(intlLocale)}` : undefined}>
  {#if rates}
    <div class="converter">
      <input class="input" type="number" min="0" step="any" bind:value={amount} aria-label={t.currency.amount} />
      <select class="input" bind:value={from} aria-label={t.currency.from}>
        {#each codes as code (code)}<option>{code}</option>{/each}
      </select>
      <button class="icon-btn swap" onclick={swap} aria-label={t.currency.swap}><ArrowLeftRight size={16} /></button>
      <select class="input" bind:value={to} aria-label={t.currency.to}>
        {#each codes as code (code)}<option>{code}</option>{/each}
      </select>
    </div>
    <p class="result">
      {fmt.format(amount || 0)} {from} = <strong>{result === undefined ? '–' : fmt.format(result)} {to}</strong>
    </p>
    <!-- The ECB rates are for 1 EUR. The base is in the caption once, not in each row. -->
    <table>
      <caption>1 EUR =</caption>
      <tbody>
        {#each settings.value.currency.symbols as code (code)}
          {#if rates.rates[code]}
            <tr>
              <th scope="row">{code}</th>
              <td class="num">{fmt.format(rates.rates[code])}</td>
            </tr>
          {/if}
        {/each}
      </tbody>
    </table>
  {:else}
    <p class="muted">{error || t.common.loading}</p>
  {/if}
</Panel>

<style>
  .converter {
    display: grid;
    grid-template-columns: 1fr auto auto auto;
    gap: 6px;
    align-items: center;
  }
  select.input {
    width: auto;
  }
  .result {
    margin: 10px 0;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.85rem;
  }
  caption {
    text-align: left;
    padding-bottom: 4px;
    color: var(--text-muted);
    font-size: var(--fs-xs);
    font-weight: 600;
  }
  th,
  td {
    padding: 4px 0;
    border-top: 1px solid var(--glass-border);
  }
  th {
    text-align: left;
    font-weight: 500;
    color: var(--text-muted);
  }
  .num {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .muted {
    color: var(--text-muted);
  }
</style>
