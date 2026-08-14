export function humanizeError(error: unknown): string {
  if (!error) return '';
  const e = error as { name?: string; shortMessage?: string; message?: string };
  const name = e?.name ?? '';
  const message = e?.shortMessage ?? e?.message ?? String(error);

  if (name.includes('UserRejectedRequest')) return 'Transaction rejected in your wallet.';
  if (name.includes('ChainMismatch') || /chain mismatch/i.test(message))
    return 'Wrong network selected in your wallet.';
  if (/insufficient funds/i.test(message))
    return 'Insufficient ETH balance to pay for this transaction.';
  if (/insufficient allowance/i.test(message))
    return 'Insufficient allowance approved for this transfer.';
  if (/execution reverted/i.test(message))
    return 'Transaction reverted by the contract. Check inputs and permissions.';
  if (/nonce too low/i.test(message)) return 'Wallet nonce error. Try again.';
  if (/already pending|already known/i.test(message))
    return 'This transaction was already submitted.';

  return message || 'Something went wrong.';
}
