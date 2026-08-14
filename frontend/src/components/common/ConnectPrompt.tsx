'use client';

import { ConnectWallet } from '@/components/wallet/ConnectWallet';

export function ConnectPrompt() {
  return (
    <div className="card center">
      <p className="muted" style={{ marginTop: 0 }}>
        Connect your wallet to get started.
      </p>
      <ConnectWallet />
    </div>
  );
}
