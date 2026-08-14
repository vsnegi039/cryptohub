'use client';

import { useState } from 'react';
import { Card } from '@/components/common/Card';
import { ConnectPrompt } from '@/components/common/ConnectPrompt';
import { useHistory } from '@/hooks/useHistory';
import { useWallet } from '@/hooks/useWallet';
import { formatDate, shortenAddress } from '@/lib/format';

type Filter = 'all' | 'in' | 'out';

export default function TransactionsPage() {
  const { address, isConnected } = useWallet();
  const history = useHistory(address, 50);
  const [filter, setFilter] = useState<Filter>('all');

  if (!isConnected || !address) return <ConnectPrompt />;

  const rows = filter === 'all' ? history.txs : history.txs.filter((t) => t.direction === filter);

  return (
    <>
      <h1 className="page-head">Transactions</h1>
      <Card title="Transaction History">
        <div className="row" style={{ marginBottom: 12 }}>
          {(['all', 'in', 'out'] as const).map((f) => (
            <button
              key={f}
              type="button"
              className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? 'All' : f === 'in' ? 'Incoming' : 'Outgoing'}
            </button>
          ))}
        </div>

        {history.loading && <p className="muted">Loading transactions…</p>}
        {history.error && <p className="error-text">{history.error}</p>}
        {!history.loading && !history.error && rows.length === 0 && (
          <p className="muted">No transactions found.</p>
        )}

        {rows.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Direction</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Amount</th>
                  <th>Asset</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((t) => (
                  <tr key={`${t.hash}-${t.asset}`}>
                    <td className={t.direction === 'in' ? 'direction-in' : t.direction === 'out' ? 'direction-out' : 'direction-other'}>
                      {t.direction === 'in' ? 'IN' : t.direction === 'out' ? 'OUT' : '·'}
                    </td>
                    <td className="mono">{shortenAddress(t.from)}</td>
                    <td className="mono">{t.to ? shortenAddress(t.to) : '—'}</td>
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

        <p className="muted" style={{ marginTop: 12 }}>
          Real on-chain data from the Etherscan API. Set{' '}
          <span className="mono">NEXT_PUBLIC_ETHERSCAN_API_KEY</span> to enable. See{' '}
          <span className="mono">docs/transaction-history.md</span> for details.
        </p>
      </Card>
    </>
  );
}
