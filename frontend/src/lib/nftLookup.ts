import type { Address, PublicClient } from 'viem';
import { nftAbi } from '@/contracts/abis';
import { isConfigured, nftAddress } from './contracts';

const V2_API = 'https://api.etherscan.io/v2/api';

interface NftTransferRow {
  from: string;
  to: string;
  tokenID: string;
}

/**
 * On-chain enumeration for non-enumerable ERC-721 contracts.
 *
 * A plain ERC721 (no ERC721Enumerable) exposes no way to ask the chain
 * "which tokens does this address own". However the CryptoHubNFT contract
 * mints tokens sequentially from ID 0 and never burns, so we can find an
 * owner's tokens by probing `ownerOf(id)` for id = 0, 1, 2, … — the first
 * reverting id marks the end of the supply. `ownerOf` reads current state,
 * so it is instant (no indexer lag) and correct even after transfers.
 *
 * Calls run through a single `multicall` per batch (one RPC request).
 */
export async function probeOwnedNftTokenIds(
  client: Pick<PublicClient, 'multicall'>,
  account: Address,
  balance: bigint,
): Promise<bigint[]> {
  const owned: bigint[] = [];
  const lower = account.toLowerCase();
  const BATCH = 100;
  const MAX_PROBE = 1000;
  let start = 0n;

  while (owned.length < Number(balance) && start < MAX_PROBE) {
    const size = Math.min(BATCH, MAX_PROBE - Number(start));
    const res = await client.multicall({
      contracts: Array.from({ length: size }, (_, i) => ({
        address: nftAddress,
        abi: nftAbi,
        functionName: 'ownerOf',
        args: [start + BigInt(i)] as const,
      })),
    });
    for (let i = 0; i < res.length; i++) {
      const r = res[i];
      if (r.status === 'failure') return owned;
      const owner = r.result as Address | undefined;
      if (owner && owner.toLowerCase() === lower) owned.push(start + BigInt(i));
    }
    start += BigInt(size);
  }
  return owned;
}

/**
 * Secondary fallback: derive owned token IDs from the contract's Transfer
 * events via the Etherscan `tokennfttx` API. For each token ID the *latest*
 * transfer's `to` is its current owner. Slower and depends on API indexing.
 */
export async function getOwnedNftTokenIds(address: Address, chainId: number): Promise<bigint[]> {
  const apiKey = process.env.NEXT_PUBLIC_ETHERSCAN_API_KEY;
  if (!apiKey)
    throw new Error('Set NEXT_PUBLIC_ETHERSCAN_API_KEY in frontend/.env.local to list NFTs.');
  if (!isConfigured(nftAddress))
    throw new Error('NFT contract not configured. Set NEXT_PUBLIC_NFT_ADDRESS.');
  if (chainId === 1337)
    throw new Error('Listing NFTs from Transfer events is not available on the local network.');

  const qs = new URLSearchParams({
    chainid: String(chainId),
    module: 'account',
    action: 'tokennfttx',
    contractaddress: nftAddress,
    page: '1',
    offset: '1000',
    sort: 'asc',
    apikey: apiKey,
  }).toString();

  const res = await fetch(`${V2_API}?${qs}`);
  const data = await res.json();
  if (data.status !== '1') {
    if (data.message === 'No transactions found') return [];
    const detail = typeof data.result === 'string' ? data.result : undefined;
    throw new Error(detail ?? data.message ?? 'Failed to load NFT transfers.');
  }

  const rows = data.result as NftTransferRow[];
  const lower = address.toLowerCase();
  const latestOwner = new Map<string, string>();
  for (const r of rows) {
    latestOwner.set(r.tokenID, r.to.toLowerCase());
  }

  return [...latestOwner.entries()]
    .filter(([, to]) => to === lower)
    .map(([id]) => {
      try {
        return BigInt(id);
      } catch {
        return null;
      }
    })
    .filter((v): v is bigint => v !== null);
}
