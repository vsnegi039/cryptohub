'use client';

import { useEffect, useMemo, useState } from 'react';
import { isAddress, parseUnits, type Address } from 'viem';
import { usePublicClient, useSendTransaction, useWaitForTransactionReceipt } from 'wagmi';
import { Card } from '@/components/common/Card';
import { ConnectPrompt } from '@/components/common/ConnectPrompt';
import { TxStatus } from '@/components/transaction/TxStatus';
import { useEnsureChain } from '@/hooks/useEnsureChain';
import { useTxStatus } from '@/hooks/useTxStatus';
import { useWallet } from '@/hooks/useWallet';
import { formatBalance } from '@/lib/format';

export default function SendPage() {
  const { address, isConnected, chainId, nativeBalance } = useWallet();
  const publicClient = usePublicClient();
  const { ensureChain } = useEnsureChain();
  const [to, setTo] = useState('');
  const [amount, setAmount] = useState('');

  const { data: hash, sendTransaction, isPending, isError, error } = useSendTransaction();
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

  const value = useMemo(() => {
    if (!amount) return undefined;
    try {
      return parseUnits(amount, 18);
    } catch {
      return undefined;
    }
  }, [amount]);

  const balance = nativeBalance?.value ?? 0n;
  const insufficient = value !== undefined && value > balance;
  const valid = isAddress(to) && value !== undefined && value > 0n && !insufficient;

  const [fee, setFee] = useState<bigint | null>(null);
  useEffect(() => {
    let cancelled = false;
    async function estimate() {
      if (!valid || !address || !publicClient) {
        setFee(null);
        return;
      }
      try {
        const gas = await publicClient.estimateGas({
          account: address,
          to: to as Address,
          value,
        });
        const gasPrice = await publicClient.getGasPrice();
        if (!cancelled) setFee(gas * gasPrice);
      } catch {
        if (!cancelled) setFee(null);
      }
    }
    estimate();
    return () => {
      cancelled = true;
    };
  }, [valid, to, value, address, publicClient]);

  const busy = tx.status === 'awaitingWallet' || tx.status === 'submitted' || tx.status === 'pending';

  if (!isConnected || !address) return <ConnectPrompt />;

  return (
    <>
      <h1 className="page-head">Send</h1>
      <Card title="Send Native Token (ETH)">
        <div className="balance-label">Available balance</div>
        <div className="balance-big" style={{ fontSize: 24 }}>
          {formatBalance(balance, 18)} ETH
        </div>

        <label className="label">Recipient address</label>
        <input
          className="input"
          placeholder="0x…"
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />

        <label className="label">Amount (ETH)</label>
        <div className="row">
          <input
            className="input"
            type="number"
            min="0"
            step="any"
            placeholder="0.0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            style={{ flex: 1 }}
          />
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setAmount(formatBalance(balance, 18))}>
            Max
          </button>
        </div>

        {insufficient && <p className="error-text">Amount exceeds your balance.</p>}
        {fee !== null && <p className="muted">Estimated gas: ~{formatBalance(fee, 18)} ETH</p>}

        <button
          type="button"
          className="btn btn-primary btn-block"
          disabled={!valid || busy}
          onClick={async () => {
            await ensureChain();
            sendTransaction({ to: to as Address, value });
          }}
        >
          {tx.status === 'awaitingWallet' ? 'Waiting for wallet…' : 'Send'}
        </button>

        <TxStatus status={tx.status} errorText={tx.errorText} hash={hash} chainId={chainId} />
      </Card>
    </>
  );
}
