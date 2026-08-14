'use client';

import { useState } from 'react';
import { useReadContract, useWaitForTransactionReceipt, useWriteContract } from 'wagmi';
import type { Address } from 'viem';
import { Card } from '@/components/common/Card';
import { ConnectPrompt } from '@/components/common/ConnectPrompt';
import { TxStatus } from '@/components/transaction/TxStatus';
import { nftAbi } from '@/contracts/abis';
import { isConfigured, nftAddress } from '@/lib/contracts';
import { metadataToDataUri } from '@/lib/ipfs';
import { useEnsureChain } from '@/hooks/useEnsureChain';
import { useTxStatus } from '@/hooks/useTxStatus';
import { useWallet } from '@/hooks/useWallet';

export default function MintNftPage() {
  const { address, isConnected, chainId } = useWallet();
  const { ensureChain } = useEnsureChain();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [customUri, setCustomUri] = useState('');

  const configured = isConfigured(nftAddress);
  const owner = useReadContract({
    address: nftAddress,
    abi: nftAbi,
    functionName: 'owner',
    query: { enabled: configured },
  });
  const supply = useReadContract({
    address: nftAddress,
    abi: nftAbi,
    functionName: 'totalSupply',
    query: { enabled: configured },
  });

  const { writeContract, data: hash, isPending, isError, error } = useWriteContract();
  const receipt = useWaitForTransactionReceipt({ hash });
  const tx = useTxStatus({
    isPending,
    isError,
    error,
    hash,
    isConfirming: receipt.isLoading,
    isConfirmed: receipt.isSuccess,
    isReceiptError: receipt.isError,
  });

  const contractOwner = owner.data as Address | undefined;
  const isOwner = !!address && !!contractOwner && address.toLowerCase() === contractOwner.toLowerCase();
  const canMint = isOwner && !!address && name.trim() !== '' && imageUrl.trim() !== '';
  const busy = tx.status === 'awaitingWallet' || tx.status === 'submitted' || tx.status === 'pending';

  async function doMint() {
    if (!address) return;
    await ensureChain();
    const uri = customUri.trim() || metadataToDataUri(name.trim(), description.trim(), imageUrl.trim());
    writeContract({ address: nftAddress, abi: nftAbi, functionName: 'mint', args: [address, uri] });
  }

  if (!isConnected || !address) return <ConnectPrompt />;
  if (!configured)
    return (
      <div className="notice info">
        NFT contract not configured. Set <span className="mono">NEXT_PUBLIC_NFT_ADDRESS</span> in{' '}
        <span className="mono">frontend/.env.local</span>.
      </div>
    );
  if (!isOwner)
    return (
      <div className="notice warning">
        Only the NFT contract owner can mint. Owner:{' '}
        <span className="mono">{contractOwner ?? 'unknown'}</span>
      </div>
    );

  const newTokenId = tx.status === 'confirmed' && supply.data ? supply.data - 1n : null;

  return (
    <>
      <h1 className="page-head">Mint NFT</h1>

      <div className="grid2">
        <Card title="New NFT">
          <label className="label">Name</label>
          <input className="input" placeholder="My first NFT" value={name} onChange={(e) => setName(e.target.value)} />

          <label className="label">Description</label>
          <textarea
            className="input"
            rows={3}
            placeholder="Optional description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <label className="label">Image URL (HTTPS or ipfs://)</label>
          <input
            className="input"
            placeholder="https://… or ipfs://…"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />

          <label className="label">Metadata URI (optional override)</label>
          <input
            className="input"
            placeholder="ipfs://… (leave empty to auto-generate)"
            value={customUri}
            onChange={(e) => setCustomUri(e.target.value)}
          />

          <button type="button" className="btn btn-primary btn-block" disabled={!canMint || busy} onClick={doMint}>
            {tx.status === 'awaitingWallet' ? 'Waiting for wallet…' : 'Mint NFT'}
          </button>
          <TxStatus status={tx.status} errorText={tx.errorText} hash={hash} chainId={chainId} />
          {newTokenId !== null && (
            <p className="muted">
              Minted token ID: <span className="mono">#{newTokenId.toString()}</span>. See it on the
              NFTs page.
            </p>
          )}
        </Card>

        <Card title="How metadata works">
          <p className="muted" style={{ marginTop: 0 }}>
            If you leave the metadata URI empty, the app builds a JSON metadata object
            (name, description, image) and stores it with the NFT as a data URI.
          </p>
          <p className="muted">
            For a production demo, upload your metadata JSON to IPFS (e.g. Pinata or NFT.Storage)
            and paste the <span className="mono">ipfs://…</span> URI into the metadata field. The
            app resolves <span className="mono">ipfs://</span> through a public gateway when
            displaying NFTs.
          </p>
        </Card>
      </div>
    </>
  );
}
