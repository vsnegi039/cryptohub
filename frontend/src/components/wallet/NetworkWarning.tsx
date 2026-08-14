'use client';

import { useSwitchChain } from 'wagmi';
import { localhost, sepolia } from 'wagmi/chains';
import { useWallet } from '@/hooks/useWallet';
import { SUPPORTED_CHAIN_IDS } from '@/lib/contracts';

const CHAIN_LABELS: Record<number, string> = {
  [sepolia.id]: 'Sepolia',
  [localhost.id]: 'Localhost',
};

export function NetworkWarning() {
  const { chainId, isConnected } = useWallet();
  const { switchChain, isPending } = useSwitchChain();

  if (!isConnected || !chainId) return null;
  if (SUPPORTED_CHAIN_IDS.includes(chainId as (typeof SUPPORTED_CHAIN_IDS)[number])) return null;

  return (
    <div className="notice warning" role="alert">
      <strong>Wrong network.</strong> Please switch to a supported network to continue.
      <div className="row" style={{ marginTop: 10 }}>
        {SUPPORTED_CHAIN_IDS.map((id) => (
          <button
            key={id}
            type="button"
            className="btn btn-outline btn-sm"
            disabled={isPending}
            onClick={() => switchChain({ chainId: id })}
          >
            Switch to {CHAIN_LABELS[id]}
          </button>
        ))}
      </div>
    </div>
  );
}
