import { formatUnits, type Address } from 'viem';
import { explorerTxUrl } from './explorer';
import { isConfigured, juniorTokenAddress, nftAddress } from './contracts';
import type { HistoryTx } from '@/types';

const V2_API = 'https://api.etherscan.io/v2/api';
const LOCALHOST_CHAIN_ID = 1337;

interface RawTx {
  hash: string;
  from: string;
  to: string;
  value: string;
  timeStamp: string;
  contractAddress?: string;
  tokenName?: string;
  tokenSymbol?: string;
  tokenDecimal?: string;
}

/**
 * Retrieves the real on-chain transfer history of the deployed CryptoHub contracts
 * (JUNIOR token / CryptoHub NFT) via the Etherscan API V2.
 *
 * Unlike an address-scoped query, this lists EVERY transfer that ever happened on
 * the contracts — mints to other wallets, transfers between third parties, etc.
 * Native (chain-level) ETH transfers are intentionally excluded.
 * See docs/transaction-history.md for details and limitations.
 */
export async function getTransactionHistory(
  address: Address,
  chainId: number,
  limit = 25,
): Promise<HistoryTx[]> {
  const apiKey = process.env.NEXT_PUBLIC_ETHERSCAN_API_KEY;
  if (!apiKey)
    throw new Error('Set NEXT_PUBLIC_ETHERSCAN_API_KEY in frontend/.env.local to load history.');
  if (chainId === LOCALHOST_CHAIN_ID)
    throw new Error('Transaction history is not available on the local network.');

  const contracts = [juniorTokenAddress, nftAddress].filter(isConfigured);
  if (contracts.length === 0) return [];

  const rows = await Promise.all(
    contracts.map((contract) => fetchContractTransfers(contract, chainId, apiKey)),
  );

  return rows
    .flat()
    .map((t) => normalize(t, address, chainId))
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, limit);
}

async function fetchContractTransfers(
  contract: string,
  chainId: number,
  apiKey: string,
): Promise<RawTx[]> {
  const qs = new URLSearchParams({
    chainid: String(chainId),
    module: 'account',
    action: 'tokentx',
    contractaddress: contract,
    page: '1',
    offset: '100',
    sort: 'desc',
    apikey: apiKey,
  }).toString();

  return fetchEtherscan(`${V2_API}?${qs}`);
}

async function fetchEtherscan(url: string): Promise<RawTx[]> {
  const res = await fetch(url);
  const data = await res.json();
  if (data.status !== '1') {
    if (data.message === 'No transactions found') return [];
    const detail = typeof data.result === 'string' ? data.result : undefined;
    throw new Error(detail ?? data.message ?? 'Failed to load transaction history.');
  }
  return data.result as RawTx[];
}

function normalize(t: RawTx, address: Address, chainId: number): HistoryTx {
  const lower = address.toLowerCase();
  const from = t.from.toLowerCase();
  const to = (t.to || '').toLowerCase();
  const direction: HistoryTx['direction'] = from === lower ? 'out' : to === lower ? 'in' : 'other';
  const decimals = Number(t.tokenDecimal ?? 18);
  const raw = BigInt(t.value || '0');
  const amount = decimals > 0 ? formatUnits(raw, decimals) : raw.toString();

  return {
    hash: t.hash,
    from: t.from,
    to: t.to || '',
    direction,
    amount,
    asset: t.tokenSymbol ?? 'Token',
    timestamp: Number(t.timeStamp) * 1000,
    status: 'Success',
    explorerUrl: explorerTxUrl(chainId, t.hash),
  };
}
