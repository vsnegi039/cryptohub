'use client';

import { explorerTxUrl } from '@/lib/explorer';
import type { TxStatus as TxStatusType } from '@/types';

const LABELS: Record<TxStatusType, { text: string; cls: string }> = {
  idle: { text: '', cls: '' },
  awaitingWallet: { text: 'Waiting for wallet…', cls: 'pending' },
  submitted: { text: 'Submitted', cls: 'info' },
  pending: { text: 'Confirming…', cls: 'pending' },
  confirmed: { text: 'Confirmed', cls: 'confirmed' },
  rejected: { text: 'Rejected', cls: 'failed' },
  failed: { text: 'Failed', cls: 'failed' },
};

export function TxStatus({
  status,
  errorText,
  hash,
  chainId,
}: {
  status: TxStatusType;
  errorText?: string;
  hash?: `0x${string}`;
  chainId?: number;
}) {
  if (status === 'idle') return null;
  const { text, cls } = LABELS[status];
  const url = hash && chainId ? explorerTxUrl(chainId, hash) : null;

  return (
    <div className="tx-status" role="status">
      <span className={`badge ${cls}`}>{text}</span>
      {errorText && <p className="error-text">{errorText}</p>}
      {url && (
        <a className="link" href={url} target="_blank" rel="noreferrer">
          View on explorer
        </a>
      )}
    </div>
  );
}
