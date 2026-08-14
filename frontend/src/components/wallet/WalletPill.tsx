'use client';

import { ConnectWallet } from '@/components/wallet/ConnectWallet';
import { CopyButton } from '@/components/common/CopyButton';
import { useWallet } from '@/hooks/useWallet';
import { formatBalance, shortenAddress } from '@/lib/format';

export function WalletPill() {
  const { address, isConnected, disconnect, nativeBalance } = useWallet();

  if (!isConnected || !address) return <ConnectWallet />;

  return (
    <div className="pill">
      <span className="pill-balance mono">
        {nativeBalance ? `${formatBalance(nativeBalance.value, 18)} ETH` : '…'}
      </span>
      <span className="mono pill-address">{shortenAddress(address)}</span>
      <CopyButton value={address} label="Copy" />
      <button type="button" className="btn-ghost" onClick={() => disconnect()}>
        Disconnect
      </button>
    </div>
  );
}
