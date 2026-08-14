import { formatUnits } from 'viem';

export function shortenAddress(address: string, chars = 4): string {
  if (!address) return '';
  return `${address.slice(0, chars + 2)}…${address.slice(-chars)}`;
}

export function formatBalance(value: bigint | undefined, decimals = 18, digits = 4): string {
  if (value === undefined) return '—';
  const formatted = formatUnits(value, decimals);
  const [int, frac] = formatted.split('.');
  return frac ? `${int}.${frac.slice(0, digits)}` : int;
}

export function formatDate(ts: number): string {
  return new Date(ts).toLocaleString();
}
