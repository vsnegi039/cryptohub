import { useMemo } from 'react';
import type { Hash } from 'viem';
import type { TxStatus } from '@/types';
import { humanizeError } from '@/lib/errors';

interface TxStateInput {
  isPending?: boolean;
  isError?: boolean;
  error?: Error | null;
  hash?: Hash | undefined;
  isConfirming?: boolean;
  isConfirmed?: boolean;
  isReceiptError?: boolean;
}

/**
 * Maps the raw wagmi write + receipt states onto the required transaction
 * lifecycle: idle → awaitingWallet → submitted → pending → confirmed | rejected | failed.
 */
export function useTxStatus(args: TxStateInput): { status: TxStatus; errorText: string } {
  return useMemo(() => {
    const { isPending, isError, error, hash, isConfirming, isConfirmed, isReceiptError } = args;
    let status: TxStatus = 'idle';

    if (isConfirmed) status = 'confirmed';
    else if (isReceiptError && hash) status = 'failed';
    else if (hash && isConfirming) status = 'pending';
    else if (hash) status = 'submitted';
    else if (isPending) status = 'awaitingWallet';
    else if (isError) status = isRejected(error) ? 'rejected' : 'failed';

    return {
      status,
      errorText: status === 'failed' || status === 'rejected' ? humanizeError(error) : '',
    };
  }, [args.isPending, args.isError, args.error, args.hash, args.isConfirming, args.isConfirmed, args.isReceiptError]);
}

function isRejected(error?: Error | null): boolean {
  const name = (error as { name?: string } | null | undefined)?.name ?? '';
  return name.includes('UserRejectedRequest');
}
