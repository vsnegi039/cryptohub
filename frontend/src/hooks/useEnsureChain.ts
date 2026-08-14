import { useCallback } from 'react';
import { useChainId, useSwitchChain } from 'wagmi';
import { PRIMARY_CHAIN_ID, SUPPORTED_CHAIN_IDS } from '@/lib/contracts';

/**
 * Switches the wallet to the primary (Sepolia) chain when the current network is
 * unrecognized (e.g. MetaMask left on mainnet). Run before any write transaction
 * so contract calls never get submitted to the wrong chain.
 */
export function useEnsureChain() {
  const chainId = useChainId();
  const { switchChain } = useSwitchChain();

  const ensureChain = useCallback(async () => {
    if (chainId && !(SUPPORTED_CHAIN_IDS as readonly number[]).includes(chainId)) {
      try {
        await switchChain({ chainId: PRIMARY_CHAIN_ID });
      } catch {
        // fall through — the write itself will surface any remaining chain error
      }
    }
  }, [chainId, switchChain]);

  return { ensureChain };
}
