/** Exchange rates of the European Central Bank via the Frankfurter API (no API key, ADR-0008). */
import { cached, fetchJson } from './cache';

export interface Rates {
  base: string;
  date: string;
  rates: Record<string, number>;
}

const TTL_MS = 6 * 60 * 60 * 1000;

export function getRates(): Promise<Rates> {
  return cached('rates', 'EUR', TTL_MS, async () => {
    const data = await fetchJson<Rates>('https://api.frankfurter.dev/v1/latest?base=EUR');
    return { base: data.base, date: data.date, rates: { ...data.rates, EUR: 1 } };
  });
}

/** Converts an amount between two currencies with EUR-based rates. */
export function convert(amount: number, from: string, to: string, rates: Record<string, number>): number | undefined {
  const a = rates[from];
  const b = rates[to];
  if (!a || !b) return undefined;
  return (amount / a) * b;
}
