'use client';

import { Card } from '@/components/common/Card';
import { ConnectPrompt } from '@/components/common/ConnectPrompt';
import { CopyButton } from '@/components/common/CopyButton';
import { useHistory } from '@/hooks/useHistory';
import { useNfts } from '@/hooks/useNfts';
import { useTokenInfo } from '@/hooks/useToken';
import { useWallet } from '@/hooks/useWallet';
import { explorerAddressUrl } from '@/lib/explorer';
import { formatBalance, formatDate } from '@/lib/format';

export default function DashboardPage() {
  const { address, isConnected, chainId, nativeBalance } = useWallet();
  const token = useTokenInfo(address);
  const nfts = useNfts(address);
  const history = useHistory(address, 5);

  if (!isConnected || !address) return <ConnectPrompt />;

  const explorer = chainId ? explorerAddressUrl(chainId, address) : null;

  return (
    <>
      <h1 className="page-head">Dashboard</h1>

      <div className="grid2">
        <Card title="Wallet">
          <p className="mono" style={{ margin: 0, fontSize: 15 }}>
            {address}
          </p>
          <div className="row" style={{ margin: '10px 0' }}>
            <CopyButton value={address} />
            {explorer && (
              <a className="link" href={explorer} target="_blank" rel="noreferrer">
                View on explorer
              </a>
            )}
          </div>
          <div className="balance-label">Native balance</div>
          <div className="balance-big">{nativeBalance ? formatBalance(nativeBalance.value, 18) : '—'} ETH</div>
        </Card>

        <Card title="Tokens & NFTs">
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <div>
              <div className="balance-label">JUNIOR (JNR)</div>
              <div className="balance-big" style={{ fontSize: 26 }}>
                {token.loading ? '…' : formatBalance(token.balance, token.decimals)}
              </div>
            </div>
            <div>
              <div className="balance-label">NFTs owned</div>
              <div className="balance-big" style={{ fontSize: 26 }}>
                {nfts.balance.toString()}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {!token.configured && (
        <div className="notice info">
          Contracts not configured. Add{' '}
          <span className="mono">NEXT_PUBLIC_JUNIOR_TOKEN_ADDRESS</span> and{' '}
          <span className="mono">NEXT_PUBLIC_NFT_ADDRESS</span> to{' '}
          <span className="mono">frontend/.env.local</span>.
        </div>
      )}

      <Card title="Recent Activity">
        {history.loading && <p className="muted">Loading…</p>}
        {history.error && <p className="error-text">{history.error}</p>}
        {!history.loading && !history.error && history.txs.length === 0 && (
          <p className="muted">No transactions found.</p>
        )}
        {history.txs.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Direction</th>
                  <th>Amount</th>
                  <th>Asset</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {history.txs.map((t) => (
                  <tr key={t.hash}>
                    <td className={t.direction === 'in' ? 'direction-in' : t.direction === 'out' ? 'direction-out' : 'direction-other'}>
                      {t.direction === 'in' ? 'IN' : t.direction === 'out' ? 'OUT' : '·'}
                    </td>
                    <td className="mono">{t.amount}</td>
                    <td>{t.asset}</td>
                    <td className="muted">{formatDate(t.timestamp)}</td>
                    <td>
                      <span className={`badge ${t.status === 'Success' ? 'confirmed' : 'failed'}`}>
                        {t.status}
                      </span>
                    </td>
                    <td>
                      {t.explorerUrl && (
                        <a className="link" href={t.explorerUrl} target="_blank" rel="noreferrer">
                          Explorer
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
