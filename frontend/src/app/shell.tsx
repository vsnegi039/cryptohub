'use client';

import { Nav } from '@/components/Nav';

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="app">
      <Nav />
      <main>{children}</main>
    </div>
  );
}
