import { useAccount, useBalance, useChainId, useConnect, useDisconnect } from 'wagmi';
import type { Address } from 'viem';

export function useWallet() {
  const { address, isConnected, status } = useAccount();
  const { disconnect } = useDisconnect();
  const { connect, connectors, isPending: isConnecting } = useConnect();
  const chainId = useChainId();
  const { data: nativeBalance, isLoading, refetch } = useBalance({ address });

  return {
    address: address as Address | undefined,
    isConnected,
    status,
    chainId,
    connect,
    connectors,
    isConnecting,
    disconnect,
    nativeBalance,
    balanceLoading: isLoading,
    refetchBalance: refetch,
  };
}
