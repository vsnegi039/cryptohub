'use client';

import { Card } from '@/components/common/Card';
import { ConnectPrompt } from '@/components/common/ConnectPrompt';
import { NftCard } from '@/components/nft/NftCard';
import { useNfts } from '@/hooks/useNfts';
import { useWallet } from '@/hooks/useWallet';

export default function NftsPage() {
  const { address, isConnected } = useWallet();
  const { configured, loading, error, nfts, balance, refresh } = useNfts(address);

  if (!isConnected || !address) return <ConnectPrompt />;
  if (!configured)
    return (
      <div className="notice info">
        NFT contract not configured. Set <span className="mono">NEXT_PUBLIC_NFT_ADDRESS</span> in{' '}
        <span className="mono">frontend/.env.local</span>.
      </div>
    );

  return (
    <>
      <h1 className="page-head">My NFTs</h1>

      <div className="row" style={{ marginBottom: 16 }}>
        <span className="badge info">Owned: {balance.toString()}</span>
        <button type="button" className="btn btn-sm btn-outline" onClick={refresh}>
          Refresh
        </button>
      </div>

      {loading && <p className="muted">Loading NFTs…</p>}
      {error && <p className="error-text">{error}</p>}
      {!loading && !error && nfts.length === 0 && (
        <p className="muted">You don't own any NFTs yet.</p>
      )}

      {nfts.length > 0 && (
        <div className="nft-grid">
          {nfts.map((n) => (
            <NftCard key={n.tokenIdText} nft={n} />
          ))}
        </div>
      )}
    </>
  );
}
