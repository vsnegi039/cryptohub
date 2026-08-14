import type { Address } from 'viem';
import { localhost, sepolia } from 'wagmi/chains';

export const SUPPORTED_CHAIN_IDS = [sepolia.id, localhost.id] as const;

export const PRIMARY_CHAIN_ID = sepolia.id;

export const juniorTokenAddress = (process.env.NEXT_PUBLIC_JUNIOR_TOKEN_ADDRESS ?? '') as Address;
export const nftAddress = (process.env.NEXT_PUBLIC_NFT_ADDRESS ?? '') as Address;

export function isConfigured(address: Address): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}
