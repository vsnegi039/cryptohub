import { useCallback, useEffect, useState } from 'react';
import type { Address } from 'viem';
import { useChainId } from 'wagmi';
import { getTransactionHistory } from '@/lib/history';
import type { HistoryTx } from '@/types';

const CACHE_TTL_MS = 30_000;
const cache = new Map<string, { txs: HistoryTx[]; at: number }>();

export function useHistory(address?: Address, limit = 25) {
  const chainId = useChainId();
  const [txs, setTxs] = useState<HistoryTx[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!address) return;
    const key = `${address}-${chainId}-${limit}`;
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
      setTxs(hit.txs);
      setError('');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const list = await getTransactionHistory(address, chainId, limit);
      cache.set(key, { txs: list, at: Date.now() });
      setTxs(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [address, chainId, limit]);

  useEffect(() => {
    load();
  }, [load]);

  return { txs, loading, error, refresh: load };
}
