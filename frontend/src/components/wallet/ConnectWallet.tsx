'use client';

import { useWallet } from '@/hooks/useWallet';

export function ConnectWallet() {
  const { connect, connectors, isConnecting } = useWallet();

  if (!connectors.length) {
    return <p className="muted">No injected wallet found. Install MetaMask.</p>;
  }

  return (
    <button
      type="button"
      className="btn btn-primary"
      disabled={isConnecting}
      onClick={() => connect({ connector: connectors[0] })}
    >
      {isConnecting ? 'Connecting…' : 'Connect Wallet'}
    </button>
  );
}
