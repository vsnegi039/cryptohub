'use client';

import { useEffect, useState } from 'react';
import { formatUnits, isAddress, parseUnits, type Address } from 'viem';
import { Card } from '@/components/common/Card';
import { ConnectPrompt } from '@/components/common/ConnectPrompt';
import { TxStatus } from '@/components/transaction/TxStatus';
import { useAllowance, useTokenInfo, useTokenWrite } from '@/hooks/useToken';
import { useWallet } from '@/hooks/useWallet';
import { formatBalance, shortenAddress } from '@/lib/format';

export default function TokenPage() {
  const { address, isConnected, chainId } = useWallet();
  const token = useTokenInfo(address);
  const w = useTokenWrite();

  const [to, setTo] = useState('');
  const [amount, setAmount] = useState('');
  const [mintTo, setMintTo] = useState('');
  const [mintAmount, setMintAmount] = useState('');
  const [spender, setSpender] = useState('');
  const [approveAmount, setApproveAmount] = useState('');
  const [tfFrom, setTfFrom] = useState('');
  const [tfTo, setTfTo] = useState('');
  const [tfAmount, setTfAmount] = useState('');
  const [checkOwner, setCheckOwner] = useState('');
  const [checkSpender, setCheckSpender] = useState('');

  useEffect(() => {
    if (address && mintTo === '') setMintTo(address);
  }, [address, mintTo]);

  const allowance = useAllowance(
    isAddress(checkOwner) ? (checkOwner as Address) : undefined,
    isAddress(checkSpender) ? (checkSpender as Address) : undefined,
  );

  const dec = token.decimals;
  const tryParse = (v: string) => {
    try {
      return parseUnits(v, dec);
    } catch {
      return undefined;
    }
  };

  const parsedAmount = tryParse(amount);
  const validTransfer =
    isAddress(to) && !!parsedAmount && parsedAmount > 0n && parsedAmount <= token.balance;

  const isOwner =
    !!address &&
    !!token.owner &&
    address.toLowerCase() === token.owner.toLowerCase();
  const parsedMint = tryParse(mintAmount);
  const validMint = isOwner && isAddress(mintTo) && !!parsedMint && parsedMint > 0n;

  const parsedApprove = tryParse(approveAmount);
  const validApprove = isAddress(spender) && !!parsedApprove && parsedApprove > 0n;

  const parsedTf = tryParse(tfAmount);
  const validTf = isAddress(tfFrom) && isAddress(tfTo) && !!parsedTf && parsedTf > 0n;

  const busy =
    w.tx.status !== 'idle' && w.tx.status !== 'failed' && w.tx.status !== 'rejected';

  if (!isConnected || !address) return <ConnectPrompt />;
  if (!token.configured)
    return (
      <div className="notice info">
        JUNIOR token contract not configured. Set{' '}
        <span className="mono">NEXT_PUBLIC_JUNIOR_TOKEN_ADDRESS</span> in{' '}
        <span className="mono">frontend/.env.local</span>.
      </div>
    );

  return (
    <>
      <h1 className="page-head">JUNIOR Token</h1>

      <Card title="Overview">
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <div>
            <div className="balance-label">
              Balance ({token.symbol})
            </div>
            <div className="balance-big">
              {token.loading ? '…' : formatBalance(token.balance, dec)} {token.symbol}
            </div>
          </div>
          <div>
            <div className="balance-label">Total supply</div>
            <div className="balance-big" style={{ fontSize: 22 }}>
              {token.totalSupply !== undefined ? formatBalance(token.totalSupply, dec) : '—'}{' '}
              {token.symbol}
            </div>
          </div>
        </div>
        <p className="muted" style={{ marginBottom: 0 }}>
          Decimals: {dec} · Owner: <span className="mono">{token.owner}</span>
        </p>
      </Card>

      <div className="grid2">
        <Card title="Transfer">
          <label className="label">Recipient address</label>
          <input
            className="input"
            placeholder="0x…"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
          <label className="label">Amount</label>
          <input
            className="input"
            type="number"
            min="0"
            step="any"
            placeholder="0.0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          {!!parsedAmount && parsedAmount > token.balance && (
            <p className="error-text">Amount exceeds your balance.</p>
          )}
          <button
            type="button"
            className="btn btn-primary btn-block"
            disabled={!validTransfer || busy}
            onClick={() => to && parsedAmount && w.transfer(to as Address, parsedAmount)}
          >
            Transfer
          </button>
        </Card>

        {isOwner && (
          <Card title="Mint (owner only)">
            <label className="label">Recipient address</label>
            <input
              className="input"
              placeholder="0x…"
              value={mintTo}
              onChange={(e) => setMintTo(e.target.value)}
            />
            {address && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setMintTo(address)}
              >
                Mint to me ({shortenAddress(address)})
              </button>
            )}
            {mintTo !== '' && !isAddress(mintTo) && (
              <p className="notice error" style={{ marginTop: 8 }}>
                That is not a full address — paste the entire 40-character address (a shortened
                form like "0x…4C5" won't work).
              </p>
            )}
            <label className="label">Amount</label>
            <input
              className="input"
              type="number"
              min="0"
              step="any"
              placeholder="0.0"
              value={mintAmount}
              onChange={(e) => setMintAmount(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-primary btn-block"
              disabled={!validMint || busy}
              onClick={() => mintTo && parsedMint && w.mint(mintTo as Address, parsedMint)}
            >
              Mint {token.symbol}
            </button>
          </Card>
        )}

        <Card title="Approve & Allowance">
          <label className="label">Spender address</label>
          <input
            className="input"
            placeholder="0x…"
            value={spender}
            onChange={(e) => setSpender(e.target.value)}
          />
          <label className="label">Allowance amount</label>
          <input
            className="input"
            type="number"
            min="0"
            step="any"
            placeholder="0.0"
            value={approveAmount}
            onChange={(e) => setApproveAmount(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-primary btn-block"
            disabled={!validApprove || busy}
            onClick={() => spender && parsedApprove && w.approve(spender as Address, parsedApprove)}
          >
            Approve
          </button>

          <div className="spacer" />

          <label className="label">Check allowance — owner</label>
          <input
            className="input"
            placeholder="0x… (your address)"
            value={checkOwner}
            onChange={(e) => setCheckOwner(e.target.value)}
          />
          <label className="label">Check allowance — spender</label>
          <input
            className="input"
            placeholder="0x…"
            value={checkSpender}
            onChange={(e) => setCheckSpender(e.target.value)}
          />
          <p className="muted" style={{ marginBottom: 0 }}>
            Allowance:{' '}
            <span className="mono">
              {formatBalance((allowance.data as bigint | undefined) ?? 0n, dec)} {token.symbol}
            </span>
          </p>
        </Card>

        <Card title="Transfer From">
          <label className="label">From address (owner of tokens)</label>
          <input
            className="input"
            placeholder="0x…"
            value={tfFrom}
            onChange={(e) => setTfFrom(e.target.value)}
          />
          <label className="label">To address</label>
          <input
            className="input"
            placeholder="0x…"
            value={tfTo}
            onChange={(e) => setTfTo(e.target.value)}
          />
          <label className="label">Amount</label>
          <input
            className="input"
            type="number"
            min="0"
            step="any"
            placeholder="0.0"
            value={tfAmount}
            onChange={(e) => setTfAmount(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-primary btn-block"
            disabled={!validTf || busy}
            onClick={() =>
              tfFrom &&
              tfTo &&
              parsedTf &&
              w.transferFrom(tfFrom as Address, tfTo as Address, parsedTf)
            }
          >
            Transfer From
          </button>
        </Card>
      </div>

      <TxStatus status={w.tx.status} errorText={w.tx.errorText} hash={w.hash} chainId={chainId} />
    </>
  );
}
