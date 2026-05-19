export interface InfectionEvent {
  id: string;
  type: 'infection' | 'exposure' | 'dormancy' | 'mutation' | 'alert';
  message: string;
  timestamp: string;
  wave: string;
}

const generateEvents = (count: number): InfectionEvent[] => {
  const events: InfectionEvent[] = [];
  const types: InfectionEvent['type'][] = ['infection', 'exposure', 'dormancy', 'mutation', 'alert'];
  
  for (let i = 0; i < count; i++) {
    const type = types[Math.floor(Math.random() * types.length)];
    const id = Math.random().toString(36).substring(7);
    let message = '';
    
    switch (type) {
      case 'infection':
        message = `WALLET ${Math.random().toString(36).substring(2, 6).toUpperCase()}... INFECTED BY WAVE-03`;
        break;
      case 'exposure':
        message = `WALLET ${Math.random().toString(36).substring(2, 6).toUpperCase()}... EXPOSED — DORMANCY THRESHOLD APPROACHING`;
        break;
      case 'dormancy':
        message = `DORMANT HOST ${Math.random().toString(36).substring(2, 6).toUpperCase()}... REACTIVATED`;
        break;
      case 'mutation':
        message = `MUTATION WAVE-04 ARMED — ${Math.floor(Math.random() * 1000)} HOSTS TARGETED`;
        break;
      case 'alert':
        message = `CONTAINMENT FAILURE — CLUSTER GROWTH DETECTED`;
        break;
    }

    events.push({
      id: `evt-${id}`,
      type,
      message,
      timestamp: new Date(Date.now() - Math.floor(Math.random() * 10000000)).toISOString(),
      wave: `WAVE-0${Math.floor(Math.random() * 4) + 1}`
    });
  }
  
  // Sort descending
  events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  
  return events;
};

export const mockEvents: InfectionEvent[] = generateEvents(50);

export const mockStats = {
  totalInfected: 4892,
  exposed: 1247,
  dormant: 632,
  mutationWavesCompleted: 3,
  currentWave: 'WAVE-04',
  totalSpor: '284,000,000',
  infectionVelocity: '+47/hr',
  hostsOnline: 2841,
  nextWaveCountdown: '18:42:07',
  waveProgress: 68,
  targetQueue: ['3xB7...K2M', '9pL4...F1A', '7qR2...M8X', '1kJ5...N3P', '4mH6...Q9T'],
};

export const mockLeaderboards = {
  topHolders: [
    { address: '7xA9...F2B', balance: 48200000, status: 'Mutated' },
    { address: '3kR2...M4N', balance: 31500000, status: 'Infected' },
    { address: '9pL4...F1A', balance: 27800000, status: 'Infected' },
    { address: '2mK1...E9A', balance: 19200000, status: 'Dormant' },
    { address: '5nQ8...P3C', balance: 15600000, status: 'Mutated' },
    { address: '8jH3...K7L', balance: 12400000, status: 'Infected' },
    { address: '1bG6...R2S', balance: 9800000, status: 'Exposed' },
    { address: '4dF9...T5U', balance: 7200000, status: 'Infected' },
    { address: '6eE1...W8V', balance: 5100000, status: 'Infected' },
    { address: '0cD7...X4Y', balance: 3900000, status: 'Dormant' },
  ],
  topInfectors: [
    { address: '7xA9...F2B', infectionCount: 847, wave: 'WAVE-01' },
    { address: '9pL4...F1A', infectionCount: 623, wave: 'WAVE-02' },
    { address: '3kR2...M4N', infectionCount: 491, wave: 'WAVE-02' },
    { address: '5nQ8...P3C', infectionCount: 388, wave: 'WAVE-03' },
    { address: '2mK1...E9A', infectionCount: 271, wave: 'WAVE-01' },
    { address: '8jH3...K7L', infectionCount: 209, wave: 'WAVE-03' },
    { address: '1bG6...R2S', infectionCount: 147, wave: 'WAVE-03' },
    { address: '4dF9...T5U', infectionCount: 98, wave: 'WAVE-02' },
  ],
  topInjectors: [
    { address: '5nQ8...P3C', injected: '18.4 SOL', times: 12 },
    { address: '7xA9...F2B', injected: '14.2 SOL', times: 8 },
    { address: '3kR2...M4N', injected: '11.7 SOL', times: 6 },
    { address: '2mK1...E9A', injected: '9.3 SOL', times: 5 },
    { address: '8jH3...K7L', injected: '7.8 SOL', times: 4 },
    { address: '9pL4...F1A', injected: '6.1 SOL', times: 3 },
    { address: '1bG6...R2S', injected: '4.9 SOL', times: 3 },
    { address: '4dF9...T5U', injected: '3.2 SOL', times: 2 },
  ],
};
