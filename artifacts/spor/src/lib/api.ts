/**
 * SPOR API LAYER
 * ──────────────────────────────────────────────────────────────────────────
 * All data-fetching functions are centralised here.
 * Every function is currently backed by mock data from src/data/*.
 *
 * TODO:BACKEND — Replace each function body with a real fetch() call once
 * the backend is available.  The env var VITE_API_URL is used as the base.
 * Auth is passed via the wallet address in headers / query params where noted.
 *
 * Endpoint contract is documented in HANDOFF.md.
 */

import {
  mockStats,
  mockEvents,
  mockLeaderboards,
  type InfectionEvent,
} from '@/data/mockEvents';
import { mockWallets, type MockWallet, type WalletStatus } from '@/data/mockWallets';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

// ── Types ──────────────────────────────────────────────────────────────────

export interface OutbreakStats {
  totalInfected: number;
  exposed: number;
  dormant: number;
  mutated: number;
  mutationWavesCompleted: number;
  currentWave: string;
  totalSpor: string;
  infectionVelocity: string;
  hostsOnline: number;
  nextWaveCountdown: string;
  waveProgress: number;
  targetQueue: string[];
}

export interface LeaderboardRow {
  rank: number;
  address: string;
  metric: string | number;
  rewardSpor: number;
  claimed: boolean;
}

export interface LeaderboardData {
  topHolders: { address: string; balance: number; status: WalletStatus }[];
  topInfectors: { address: string; infectionCount: number; wave: string }[];
  topInjectors: { address: string; injected: string; times: number }[];
}

export interface ClaimEligibility {
  address: string;
  eligible: boolean;
  claimed: boolean;
  allocationSpor: number;
  reason?: string;
}

export interface ClaimResult {
  success: boolean;
  txSignature?: string;
  error?: string;
}

export interface WaveStatus {
  current: string;
  armedAt: string | null;
  executedWaves: number;
  nextWaveTarget: number;
  hostsTargeted: number;
  countdown: string;
  progress: number;
}

// ── Stats ──────────────────────────────────────────────────────────────────

/**
 * TODO:BACKEND  GET /api/stats
 * Returns current outbreak statistics.
 * No auth required — public endpoint.
 */
export async function fetchStats(): Promise<OutbreakStats> {
  if (API_BASE) {
    const res = await fetch(`${API_BASE}/api/stats`);
    if (!res.ok) throw new Error('Failed to fetch stats');
    return res.json();
  }
  // ── MOCK ──
  return {
    ...mockStats,
    mutated: mockWallets.filter(w => w.status === 'Mutated').length,
  } as OutbreakStats;
}

// ── Events Feed ────────────────────────────────────────────────────────────

/**
 * TODO:BACKEND  GET /api/events?limit=50
 * Returns the live infection event feed in descending timestamp order.
 * No auth required — public endpoint.
 * For real-time support, swap to a WebSocket subscription (see HANDOFF.md).
 */
export async function fetchEvents(limit = 50): Promise<InfectionEvent[]> {
  if (API_BASE) {
    const res = await fetch(`${API_BASE}/api/events?limit=${limit}`);
    if (!res.ok) throw new Error('Failed to fetch events');
    return res.json();
  }
  // ── MOCK ──
  return mockEvents.slice(0, limit);
}

// ── Wallets ────────────────────────────────────────────────────────────────

/**
 * TODO:BACKEND  GET /api/wallets?limit=60
 * Returns wallet node data for the 3D BubbleMap.
 * No auth required — public endpoint.
 */
export async function fetchWallets(limit = 60): Promise<MockWallet[]> {
  if (API_BASE) {
    const res = await fetch(`${API_BASE}/api/wallets?limit=${limit}`);
    if (!res.ok) throw new Error('Failed to fetch wallets');
    return res.json();
  }
  // ── MOCK ──
  return mockWallets.slice(0, limit);
}

/**
 * TODO:BACKEND  GET /api/wallets/:address
 * Returns a single wallet record by public address.
 * No auth required — public endpoint.
 */
export async function fetchWallet(address: string): Promise<MockWallet | null> {
  if (API_BASE) {
    const res = await fetch(`${API_BASE}/api/wallets/${address}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error('Failed to fetch wallet');
    return res.json();
  }
  // ── MOCK ──
  return mockWallets.find(w => w.address === address) ?? null;
}

// ── Leaderboards ───────────────────────────────────────────────────────────

/**
 * TODO:BACKEND  GET /api/leaderboards
 * Returns all three leaderboard categories.
 * No auth required — public endpoint.
 */
export async function fetchLeaderboards(): Promise<LeaderboardData> {
  if (API_BASE) {
    const res = await fetch(`${API_BASE}/api/leaderboards`);
    if (!res.ok) throw new Error('Failed to fetch leaderboards');
    return res.json();
  }
  // ── MOCK ──
  return mockLeaderboards as LeaderboardData;
}

// ── Wave Status ────────────────────────────────────────────────────────────

/**
 * TODO:BACKEND  GET /api/wave/status
 * Returns current mutation wave state.
 * No auth required — public endpoint.
 */
export async function fetchWaveStatus(): Promise<WaveStatus> {
  if (API_BASE) {
    const res = await fetch(`${API_BASE}/api/wave/status`);
    if (!res.ok) throw new Error('Failed to fetch wave status');
    return res.json();
  }
  // ── MOCK ──
  return {
    current: mockStats.currentWave,
    armedAt: null,
    executedWaves: mockStats.mutationWavesCompleted,
    nextWaveTarget: 0,
    hostsTargeted: 0,
    countdown: mockStats.nextWaveCountdown,
    progress: mockStats.waveProgress,
  };
}

// ── Rewards / Claims ───────────────────────────────────────────────────────

/**
 * TODO:BACKEND  GET /api/rewards/exposed/check?address=<ADDRESS>
 * Checks if a wallet is in the Exposed registry and has not yet claimed.
 * No auth required — public endpoint.
 *
 * Response shape: ClaimEligibility
 */
export async function checkExposedEligibility(address: string): Promise<ClaimEligibility> {
  if (API_BASE) {
    const res = await fetch(
      `${API_BASE}/api/rewards/exposed/check?address=${encodeURIComponent(address)}`
    );
    if (!res.ok) throw new Error('Failed to check eligibility');
    return res.json();
  }
  // ── MOCK ──
  const exposedSet = new Set(
    mockWallets.filter(w => w.status === 'Exposed').map(w => w.address.toLowerCase())
  );
  const eligible = exposedSet.has(address.toLowerCase());
  return {
    address,
    eligible,
    claimed: false,      // backend persists claim state — mock always returns unclaimed
    allocationSpor: 10_000,
    reason: eligible ? undefined : 'Address not in exposed registry',
  };
}

/**
 * TODO:BACKEND  POST /api/rewards/claim
 * Submits a reward claim.  Requires a signed message from the wallet to prove ownership.
 *
 * Request body:
 * {
 *   address: string,
 *   category: 'exposed' | 'infector' | 'injector' | 'mutated' | 'genesis',
 *   rank?: number,                    // required for leaderboard categories
 *   signedMessage: string,            // base58-encoded Solana signed message
 *   message: string                   // the plain-text message that was signed
 * }
 *
 * Response shape: ClaimResult
 */
export async function submitClaim(
  address: string,
  category: 'exposed' | 'infector' | 'injector' | 'mutated' | 'genesis',
  signedMessage?: string,
  rank?: number
): Promise<ClaimResult> {
  if (API_BASE) {
    const res = await fetch(`${API_BASE}/api/rewards/claim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ address, category, rank, signedMessage }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return { success: false, error: err.message ?? 'Claim failed' };
    }
    return res.json();
  }
  // ── MOCK — persist to localStorage for frontend simulation ──
  const key = 'spor-claims';
  const claimed: string[] = JSON.parse(localStorage.getItem(key) ?? '[]');
  const claimKey = `${address.toLowerCase()}:${category}:${rank ?? 0}`;
  if (claimed.includes(claimKey)) {
    return { success: false, error: 'Already claimed' };
  }
  claimed.push(claimKey);
  localStorage.setItem(key, JSON.stringify(claimed));
  return { success: true, txSignature: 'MOCK_TX_' + Math.random().toString(36).slice(2) };
}
