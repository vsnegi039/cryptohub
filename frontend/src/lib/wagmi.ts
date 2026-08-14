import { createConfig, http } from 'wagmi';
import { injected } from 'wagmi/connectors';
import { localhost, sepolia } from 'wagmi/chains';

const sepoliaRpc = process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL;

export const config = createConfig({
  chains: [sepolia, localhost],
  connectors: [injected()],
  transports: {
    [sepolia.id]: http(sepoliaRpc || undefined),
    [localhost.id]: http('http://127.0.0.1:8545'),
  },
  ssr: true,
});
