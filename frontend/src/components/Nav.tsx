'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NetworkWarning } from '@/components/wallet/NetworkWarning';
import { WalletPill } from '@/components/wallet/WalletPill';

const LINKS = [
  { href: '/', label: 'Dashboard' },
  { href: '/send', label: 'Send' },
  { href: '/receive', label: 'Receive' },
  { href: '/transactions', label: 'Transactions' },
  { href: '/token', label: 'JUNIOR' },
  { href: '/nfts', label: 'NFTs' },
  { href: '/mint-nft', label: 'Mint NFT' },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <>
      <header className="header">
        <span className="brand">CryptoHub</span>
        <WalletPill />
      </header>
      <NetworkWarning />
      <nav className="nav">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className={pathname === l.href ? 'active' : ''}>
            {l.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
