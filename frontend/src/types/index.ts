import type { Address } from 'viem';

export type TxStatus =
  | 'idle'
  | 'awaitingWallet'
  | 'submitted'
  | 'pending'
  | 'confirmed'
  | 'rejected'
  | 'failed';

export interface HistoryTx {
  hash: string;
  from: string;
  to: string;
  direction: 'in' | 'out' | 'other';
  amount: string;
  asset: string;
  timestamp: number;
  status: 'Success' | 'Failed';
  explorerUrl: string | null;
}

export interface NftMetadata {
  name?: string;
  description?: string;
  image?: string;
}

export interface NftAsset {
  tokenId: bigint;
  tokenIdText: string;
  owner: Address;
  uri: string;
  metadata?: NftMetadata;
}
