import { useCallback, useEffect, useState } from 'react';
import { zeroAddress, type Address } from 'viem';
import {
  useChainId,
  usePublicClient,
  useReadContract,
  useWaitForTransactionReceipt,
  useWriteContract,
} from 'wagmi';
import { nftAbi } from '@/contracts/abis';
import { isConfigured, nftAddress } from '@/lib/contracts';
import { humanizeError } from '@/lib/errors';
import { resolveImageUrl, toHttpUrl } from '@/lib/ipfs';
import { getOwnedNftTokenIds, probeOwnedNftTokenIds } from '@/lib/nftLookup';
import type { NftAsset } from '@/types';
import { useEnsureChain } from './useEnsureChain';
import { useTxStatus } from './useTxStatus';

const address = nftAddress;

export function useNfts(account?: Address) {
  const configured = isConfigured(address);
  const publicClient = usePublicClient();
  const chainId = useChainId();
  const balanceOf = useReadContract({
    address,
    abi: nftAbi,
    functionName: 'balanceOf',
    args: account ? [account] : undefined,
    query: { enabled: configured && !!account },
  });
  const owner = useReadContract({
    address,
    abi: nftAbi,
    functionName: 'owner',
    query: { enabled: configured },
  });

  const [nfts, setNfts] = useState<NftAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const balance = (balanceOf.data as bigint | undefined) ?? 0n;
      if (!configured || !account || !publicClient) {
        setNfts([]);
        return;
      }
      if (balance === 0n) {
        setNfts([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      setError('');
      try {
        const ids = await publicClient.multicall({
          contracts: Array.from({ length: Number(balance) }, (_, i) => ({
            address,
            abi: nftAbi,
            functionName: 'tokenOfOwnerByIndex',
            args: [account, BigInt(i)] as const,
          })),
        });

        let tokenIds: bigint[];
        if (ids.some((r) => r.status === 'failure')) {
          // Contract has no ERC721Enumerable — probe ownerOf() on-chain first
          // (instant, no indexer lag), then fall back to Transfer-event lookup.
          tokenIds = await probeOwnedNftTokenIds(publicClient, account, balance);
          if (tokenIds.length === 0) tokenIds = await getOwnedNftTokenIds(account, chainId);
          if (tokenIds.length === 0) {
            if (!cancelled) {
              setNfts([]);
              setError(
                'Could not locate your NFTs. The contract does not support on-chain listing and no matching transfer was found yet. Press Refresh in a few seconds.',
              );
            }
            return;
          }
        } else {
          tokenIds = ids
            .map((r) => r.result)
            .filter((r): r is bigint => typeof r === 'bigint');
          if (tokenIds.length === 0) {
            setNfts([]);
            return;
          }
        }

        const [uris, owners] = await Promise.all([
          publicClient.multicall({
            contracts: tokenIds.map((id) => ({
              address,
              abi: nftAbi,
              functionName: 'tokenURI',
              args: [id] as const,
            })),
          }),
          publicClient.multicall({
            contracts: tokenIds.map((id) => ({
              address,
              abi: nftAbi,
              functionName: 'ownerOf',
              args: [id] as const,
            })),
          }),
        ]);

        const assets = (
          await Promise.all(
            tokenIds.map(async (id, i): Promise<NftAsset | null> => {
              const uri = uris[i]?.result as string | undefined;
              if (!uri) return null;
              let metadata: NftAsset['metadata'];
              try {
                const res = await fetch(toHttpUrl(uri));
                metadata = await res.json();
                if (metadata?.image) metadata.image = toHttpUrl(resolveImageUrl(metadata.image));
              } catch {
                metadata = undefined;
              }
              return {
                tokenId: id,
                tokenIdText: id.toString(),
                owner: (owners[i]?.result as Address | undefined) ?? zeroAddress,
                uri,
                metadata,
              };
            }),
          )
        ).filter((a): a is NftAsset => a !== null);

        if (!cancelled) setNfts(assets);
        if (!cancelled && assets.length !== tokenIds.length) {
          setError('Some NFTs could not be loaded (metadata fetch failed).');
        }
      } catch (e) {
        if (!cancelled) setError(humanizeError(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [account, configured, publicClient, chainId, balanceOf.data, reloadKey]);

  const refresh = useCallback(() => setReloadKey((k) => k + 1), []);

  return {
    configured,
    loading,
    error,
    nfts,
    balance: (balanceOf.data as bigint | undefined) ?? 0n,
    owner: owner.data as Address | undefined,
    refresh,
  };
}

export function useNftWrite() {
  const { ensureChain } = useEnsureChain();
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

  return {
    hash,
    isPending,
    tx,
    mint: async (to: Address, uri: string) => {
      await ensureChain();
      writeContract({ address, abi: nftAbi, functionName: 'mint', args: [to, uri] });
    },
    transfer: async (from: Address, to: Address, tokenId: bigint) => {
      await ensureChain();
      writeContract({ address, abi: nftAbi, functionName: 'safeTransferFrom', args: [from, to, tokenId] });
    },
  };
}
