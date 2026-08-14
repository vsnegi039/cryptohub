'use client';

import { QRCodeSVG } from 'qrcode.react';
import { Card } from '@/components/common/Card';
import { ConnectPrompt } from '@/components/common/ConnectPrompt';
import { CopyButton } from '@/components/common/CopyButton';
import { useWallet } from '@/hooks/useWallet';

export default function ReceivePage() {
  const { address, isConnected } = useWallet();

  if (!isConnected || !address) return <ConnectPrompt />;

  return (
    <>
      <h1 className="page-head">Receive</h1>
      <Card>
        <div className="qr-box">
          <div className="qr-frame">
            <QRCodeSVG value={address} size={200} />
          </div>
          <p className="mono" style={{ margin: 0 }}>
            {address}
          </p>
          <CopyButton value={address} />
          <p className="muted" style={{ maxWidth: 400, textAlign: 'center', margin: '4px auto 0' }}>
            Share this address to receive native tokens (ETH) or JUNIOR (JNR). Always verify the
            address and network before sending real funds.
          </p>
        </div>
      </Card>
    </>
  );
}
