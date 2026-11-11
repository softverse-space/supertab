<script lang="ts">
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
      () => (error = 'Kurzy sa nepodarilo načítať.'),
    );
  });

  const codes = $derived(rates ? Object.keys(rates.rates).sort() : []);
  const result = $derived(rates ? convert(amount, from, to, rates.rates) : undefined);
  const fmt = new Intl.NumberFormat('sk-SK', { maximumFractionDigits: 4 });

  function swap() {
    [from, to] = [to, from];
  }
</script>

<Panel title="Kurzy mien" subtitle={rates ? `ECB, ${new Date(rates.date).toLocaleDateString('sk-SK')}` : undefined}>
  {#if rates}
    <div class="converter">
      <input class="input" type="number" min="0" step="any" bind:value={amount} aria-label="Suma" />
      <select class="input" bind:value={from} aria-label="Z meny">
        {#each codes as code (code)}<option>{code}</option>{/each}
      </select>
      <button class="icon-btn swap" onclick={swap} aria-label="Vymeniť meny"><ArrowLeftRight size={16} /></button>
      <select class="input" bind:value={to} aria-label="Do meny">
        {#each codes as code (code)}<option>{code}</option>{/each}
      </select>
    </div>
    <p class="result">
      {fmt.format(amount || 0)} {from} = <strong>{result === undefined ? '–' : fmt.format(result)} {to}</strong>
    </p>
    <table>
      <tbody>
        {#each settings.value.currency.symbols as code (code)}
          {#if rates.rates[code]}
            <tr>
              <td>1 EUR</td>
              <td class="num">{fmt.format(rates.rates[code])} {code}</td>
            </tr>
          {/if}
        {/each}
      </tbody>
    </table>
  {:else}
    <p class="muted">{error || 'Načítavam…'}</p>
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
  td {
    padding: 4px 0;
    border-top: 1px solid var(--glass-border);
    color: var(--text-muted);
  }
  .num {
    text-align: right;
    color: var(--text);
  }
  .muted {
    color: var(--text-muted);
  }
</style>
