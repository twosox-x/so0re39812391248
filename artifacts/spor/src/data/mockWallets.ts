export type WalletStatus = 'Infected' | 'Exposed' | 'Dormant' | 'Mutated';

export interface MockWallet {
  id: string;
  address: string;
  shortAddress: string;
  status: WalletStatus;
  sporBalance: number;
  infectionGen: number;
  infectedBy: string;
  infectedById: string;
  timestamp: string;
  x: number; y: number; z: number;
  connections: string[];
}

const generateId = () => Math.random().toString(36).substr(2, 9);
const generateAddress = () => {
  const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let res = '';
  for(let i=0; i<44; i++) res += chars.charAt(Math.floor(Math.random() * chars.length));
  return res;
};

const statuses: WalletStatus[] = ['Infected', 'Exposed', 'Dormant', 'Mutated'];
const getWeightedStatus = (): WalletStatus => {
  const r = Math.random();
  if (r < 0.5) return 'Infected';
  if (r < 0.7) return 'Exposed';
  if (r < 0.85) return 'Dormant';
  return 'Mutated';
}

const generateWallets = (count: number): MockWallet[] => {
  const wallets: MockWallet[] = [];
  const now = Date.now();
  for (let i = 0; i < count; i++) {
    const address = generateAddress();
    wallets.push({
      id: generateId(),
      address,
      shortAddress: address.substring(0, 4) + '...' + address.substring(40),
      status: getWeightedStatus(),
      sporBalance: Math.floor(Math.random() * 50000) + 1,
      infectionGen: Math.floor(Math.random() * 6) + 1,
      infectedBy: i === 0 ? 'GENESIS' : '',
      infectedById: '',
      timestamp: new Date(now - Math.floor(Math.random() * 86400000 * 30)).toISOString(),
      x: (Math.random() - 0.5) * 100,
      y: (Math.random() - 0.5) * 100,
      z: (Math.random() - 0.5) * 100,
      connections: []
    });
  }
  
  // Create infection tree connections
  wallets.forEach(w => {
    if (w.infectedBy !== 'GENESIS') {
      const parent = wallets[Math.floor(Math.random() * wallets.length)];
      if (parent.id !== w.id) {
        w.infectedBy = parent.shortAddress;
        w.infectedById = parent.id;
        w.connections.push(parent.id);
        parent.connections.push(w.id);
      }
    }
  });

  return wallets;
};

export const mockWallets: MockWallet[] = generateWallets(60);
