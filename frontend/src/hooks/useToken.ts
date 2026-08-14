import type { Address } from 'viem';
import { useReadContract, useWaitForTransactionReceipt, useWriteContract } from 'wagmi';
import { juniorTokenAbi } from '@/contracts/abis';
import { isConfigured, juniorTokenAddress } from '@/lib/contracts';
import { useEnsureChain } from './useEnsureChain';
import { useTxStatus } from './useTxStatus';

const address = juniorTokenAddress;

export function useTokenInfo(account?: Address) {
  const enabled = isConfigured(address);
  const name = useReadContract({
    address,
    abi: juniorTokenAbi,
    functionName: 'name',
    query: { enabled },
  });
  const symbol = useReadContract({
    address,
    abi: juniorTokenAbi,
    functionName: 'symbol',
    query: { enabled },
  });
  const decimals = useReadContract({
    address,
    abi: juniorTokenAbi,
    functionName: 'decimals',
    query: { enabled },
  });
  const totalSupply = useReadContract({
    address,
    abi: juniorTokenAbi,
    functionName: 'totalSupply',
    query: { enabled },
  });
  const balance = useReadContract({
    address,
    abi: juniorTokenAbi,
    functionName: 'balanceOf',
    args: account ? [account] : undefined,
    query: { enabled: enabled && !!account },
  });
  const owner = useReadContract({
    address,
    abi: juniorTokenAbi,
    functionName: 'owner',
    query: { enabled },
  });

  return {
    configured: enabled,
    loading: name.isLoading || balance.isLoading,
    name: name.data as string | undefined,
    symbol: (symbol.data as string | undefined) ?? 'JNR',
    decimals: (decimals.data as number | undefined) ?? 18,
    totalSupply: totalSupply.data as bigint | undefined,
    balance: (balance.data as bigint | undefined) ?? 0n,
    owner: owner.data as Address | undefined,
  };
}

export function useAllowance(owner?: Address, spender?: Address) {
  const enabled = isConfigured(address) && !!owner && !!spender;
  return useReadContract({
    address,
    abi: juniorTokenAbi,
    functionName: 'allowance',
    args: owner && spender ? [owner, spender] : undefined,
    query: { enabled },
  });
}

export function useTokenWrite() {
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
    transfer: async (to: Address, amount: bigint) => {
      await ensureChain();
      writeContract({ address, abi: juniorTokenAbi, functionName: 'transfer', args: [to, amount] });
    },
    mint: async (to: Address, amount: bigint) => {
      await ensureChain();
      writeContract({ address, abi: juniorTokenAbi, functionName: 'mint', args: [to, amount] });
    },
    approve: async (spender: Address, amount: bigint) => {
      await ensureChain();
      writeContract({ address, abi: juniorTokenAbi, functionName: 'approve', args: [spender, amount] });
    },
    transferFrom: async (from: Address, to: Address, amount: bigint) => {
      await ensureChain();
      writeContract({
        address,
        abi: juniorTokenAbi,
        functionName: 'transferFrom',
        args: [from, to, amount],
      });
    },
  };
}
