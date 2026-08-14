'use client';

import { useState } from 'react';
import { isAddress, type Address } from 'viem';
import { TxStatus } from '@/components/transaction/TxStatus';
import { useWallet } from '@/hooks/useWallet';
import { useNftWrite } from '@/hooks/useNfts';
import { toHttpUrl } from '@/lib/ipfs';
import { shortenAddress } from '@/lib/format';
import type { NftAsset } from '@/types';

export function NftCard({ nft }: { nft: NftAsset }) {
  const { address, chainId } = useWallet();
  const { transfer, tx, hash } = useNftWrite();
  const [to, setTo] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  const image = nft.metadata?.image ? toHttpUrl(nft.metadata.image) : toHttpUrl(nft.uri);
  const showImage = !!image && !imgFailed;
  const valid = isAddress(to);
  const busy = tx.status !== 'idle' && tx.status !== 'failed' && tx.status !== 'rejected';

  return (
    <div className="nft-card">
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt={nft.metadata?.name ?? `NFT #${nft.tokenIdText}`}
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <div className="nft-placeholder">#{nft.tokenIdText}</div>
      )}
      <div className="nft-card-body">
        <div className="nft-card-title">
          {nft.metadata?.name ?? `NFT #${nft.tokenIdText}`}
          <span className="badge info">#{nft.tokenIdText}</span>
        </div>
        {nft.metadata?.description && <p className="muted">{nft.metadata.description}</p>}
        <p className="muted mono">Owner: {shortenAddress(nft.owner)}</p>
        {address && nft.owner.toLowerCase() === address.toLowerCase() && (
          <>
            <input
              className="input"
              placeholder="Recipient address"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-outline btn-block"
              disabled={!valid || busy}
              onClick={() => transfer(address, to as Address, nft.tokenId)}
            >
              Transfer
            </button>
            <TxStatus status={tx.status} errorText={tx.errorText} hash={hash} chainId={chainId} />
          </>
        )}
      </div>
    </div>
  );
}
