import React, { useState, useMemo } from 'react';
import { Link } from 'wouter';
import { mockWallets } from '@/data/mockWallets';

// ── Types ──────────────────────────────────────────────────────────────────

type LeaderTab = 'INFECTORS' | 'INJECTORS' | 'MUTATED' | 'GENESIS';
type ClaimStatus = 'unclaimed' | 'eligible' | 'claimed' | 'ineligible' | 'checking';

const STORAGE_KEY = 'spor-claims';

function getClaimedSet(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}
function markClaimed(addr: string) {
  const s = getClaimedSet();
  s.add(addr.toLowerCase());
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...s]));
}

// ── Helpers ────────────────────────────────────────────────────────────────

function shortenAddr(addr: string) {
  return addr.slice(0, 4) + '...' + addr.slice(-4);
}

// Deterministic mock injection amounts (stable per address)
function mockInjection(addr: string): number {
  let h = 0;
  for (let i = 0; i < addr.length; i++) h = (h * 31 + addr.charCodeAt(i)) | 0;
  return Math.abs(h % 120) + 10; // 10–129 SOL
}

// ── Sub-components ─────────────────────────────────────────────────────────

function TerminalLine({ prefix = '>', children }: { prefix?: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-2 text-xs">
      <span className="text-green-500/60 shrink-0">{prefix}</span>
      <span className="text-foreground/80">{children}</span>
    </div>
  );
}

function SectionHeader({ id, title, sub }: { id: string; title: string; sub?: string }) {
  return (
    <div className="mb-4">
      <div className="text-green-500/20 text-[10px] tracking-widest mb-2">
        ══════════════════════════════════════════════════════════
      </div>
      <div className="flex items-baseline gap-3">
        <span className="text-primary/50 text-[10px] tracking-widest">[{id}]</span>
        <h2 className="text-lg font-bold text-primary tracking-widest glow-text-red">{title}</h2>
      </div>
      {sub && <p className="text-muted-foreground text-[11px] mt-1 tracking-wide">{sub}</p>}
    </div>
  );
}

// ── Exposed Claim Section ──────────────────────────────────────────────────

function ExposedClaim() {
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<ClaimStatus>('unclaimed');
  const [checkedAddr, setCheckedAddr] = useState('');

  const exposedAddrs = useMemo(
    () => new Set(mockWallets.filter(w => w.status === 'Exposed').map(w => w.address.toLowerCase())),
    []
  );

  function handleCheck() {
    if (!input.trim()) return;
    setStatus('checking');
    setTimeout(() => {
      const addr = input.trim().toLowerCase();
      const claimed = getClaimedSet();
      if (claimed.has(addr)) {
        setStatus('claimed');
      } else if (exposedAddrs.has(addr)) {
        setStatus('eligible');
      } else {
        setStatus('ineligible');
      }
      setCheckedAddr(input.trim());
    }, 900);
  }

  function handleClaim() {
    markClaimed(checkedAddr.toLowerCase());
    setStatus('claimed');
  }

  const statusColor: Record<ClaimStatus, string> = {
    unclaimed: 'text-muted-foreground',
    checking: 'text-yellow-400 blink',
    eligible: 'text-primary',
    claimed: 'text-green-400',
    ineligible: 'text-red-400',
  };
  const statusLabel: Record<ClaimStatus, string> = {
    unclaimed: '—',
    checking: 'VERIFYING ON-CHAIN...',
    eligible: '✓ ELIGIBLE — CLAIM AVAILABLE',
    claimed: '✓ ALREADY CLAIMED',
    ineligible: '✗ ADDRESS NOT IN EXPOSED REGISTRY',
  };

  return (
    <div className="space-y-4">
      <div className="border border-border/40 bg-black/40 p-4 space-y-2 text-[11px] font-mono">
        <TerminalLine prefix="//">EXPOSED WALLETS RECEIVE A ONE-TIME SPOR ALLOCATION FROM THE GENESIS RESERVE.</TerminalLine>
        <TerminalLine prefix="//">EACH WALLET MAY CLAIM ONCE. CLAIM IS PERMANENT AND NON-REVERSIBLE.</TerminalLine>
        <TerminalLine prefix="//">ALLOCATION: <span className="text-primary font-bold">10,000 $SPOR</span> PER EXPOSED WALLET.</TerminalLine>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleCheck()}
          placeholder="PASTE WALLET ADDRESS..."
          className="flex-1 bg-black border border-border text-foreground text-xs font-mono px-3 py-2 uppercase tracking-wider placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary transition-colors"
        />
        <button
          onClick={handleCheck}
          disabled={status === 'checking'}
          className="px-4 py-2 border border-border text-muted-foreground text-xs uppercase tracking-widest hover:border-foreground hover:text-foreground transition-colors disabled:opacity-40"
        >
          [CHECK]
        </button>
      </div>

      <div className="flex items-center justify-between border border-border/30 bg-black/20 px-4 py-3">
        <div>
          <div className="text-[10px] text-muted-foreground tracking-widest mb-0.5">ELIGIBILITY STATUS</div>
          <div className={`text-xs font-bold tracking-widest ${statusColor[status]}`}>{statusLabel[status]}</div>
        </div>
        {status === 'eligible' && (
          <button
            onClick={handleClaim}
            className="px-6 py-2 border-2 border-primary text-primary text-xs font-bold uppercase tracking-widest bg-primary/10 hover:bg-primary hover:text-background transition-all glow-text-red pulse-red"
          >
            [CLAIM 10,000 $SPOR]
          </button>
        )}
        {status === 'claimed' && (
          <div className="text-green-400 text-xs font-bold tracking-widest border border-green-400/30 px-4 py-2">
            CLAIMED ✓
          </div>
        )}
      </div>

      {/* Exposed wallet count */}
      <div className="grid grid-cols-3 gap-3 text-center text-[11px]">
        {[
          { label: 'EXPOSED WALLETS', val: mockWallets.filter(w => w.status === 'Exposed').length },
          { label: 'ALLOCATION PER WALLET', val: '10,000 $SPOR' },
          { label: 'CLAIMS REMAINING', val: mockWallets.filter(w => w.status === 'Exposed').length - getClaimedSet().size },
        ].map(({ label, val }) => (
          <div key={label} className="border border-border/40 bg-black/20 p-3">
            <div className="text-muted-foreground text-[9px] tracking-widest mb-1">{label}</div>
            <div className="text-primary font-bold">{val}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Leaderboard Section ────────────────────────────────────────────────────

interface LeaderEntry {
  rank: number;
  address: string;
  short: string;
  metric: string;
  reward: string;
  rewardRaw: number;
}

const TAB_META: Record<LeaderTab, { label: string; desc: string; source: string }> = {
  INFECTORS: {
    label: 'TOP INFECTORS',
    desc: 'Ranked by number of wallets directly infected. Rewards: 15% of TX Tax Yield.',
    source: 'TX TAX — 15%',
  },
  INJECTORS: {
    label: 'TOP INJECTORS',
    desc: 'Ranked by total SOL injected into mutation waves. Rewards: 25% of TX Tax Yield.',
    source: 'TX TAX — 25%',
  },
  MUTATED: {
    label: 'MUTATED HOLDERS',
    desc: 'Mutated wallets ranked by $SPOR balance. Auto staking rewards distributed per wave.',
    source: 'AUTO STAKING',
  },
  GENESIS: {
    label: 'GENESIS HOSTS',
    desc: 'Earliest infection generation holders. Bonus allocation from Creator Fee Reserve.',
    source: 'CREATOR FEES',
  },
};

function useLeaderboard(tab: LeaderTab): LeaderEntry[] {
  return useMemo(() => {
    let sorted = [...mockWallets];
    switch (tab) {
      case 'INFECTORS':
        sorted = sorted.sort((a, b) => b.connections.length - a.connections.length).slice(0, 10);
        return sorted.map((w, i) => ({
          rank: i + 1,
          address: w.address,
          short: w.shortAddress,
          metric: `${w.connections.length} VECTORS`,
          reward: `${((10 - i) * 4200).toLocaleString()} $SPOR`,
          rewardRaw: (10 - i) * 4200,
        }));
      case 'INJECTORS':
        sorted = sorted.sort((a, b) => mockInjection(b.address) - mockInjection(a.address)).slice(0, 10);
        return sorted.map((w, i) => ({
          rank: i + 1,
          address: w.address,
          short: w.shortAddress,
          metric: `${mockInjection(w.address)} SOL`,
          reward: `${((10 - i) * 6500).toLocaleString()} $SPOR`,
          rewardRaw: (10 - i) * 6500,
        }));
      case 'MUTATED':
        sorted = sorted.filter(w => w.status === 'Mutated').sort((a, b) => b.sporBalance - a.sporBalance).slice(0, 10);
        return sorted.map((w, i) => ({
          rank: i + 1,
          address: w.address,
          short: w.shortAddress,
          metric: `${w.sporBalance.toLocaleString()} $SPOR`,
          reward: `${((10 - i) * 3100).toLocaleString()} $SPOR`,
          rewardRaw: (10 - i) * 3100,
        }));
      case 'GENESIS':
        sorted = sorted.filter(w => w.infectionGen <= 2).sort((a, b) => a.infectionGen - b.infectionGen).slice(0, 10);
        return sorted.map((w, i) => ({
          rank: i + 1,
          address: w.address,
          short: w.shortAddress,
          metric: `GEN-${w.infectionGen}`,
          reward: `${((10 - i) * 8800).toLocaleString()} $SPOR`,
          rewardRaw: (10 - i) * 8800,
        }));
    }
  }, [tab]);
}

function Leaderboard() {
  const [tab, setTab] = useState<LeaderTab>('INFECTORS');
  const [claimedRows, setClaimedRows] = useState<Set<string>>(getClaimedSet);
  const entries = useLeaderboard(tab);
  const meta = TAB_META[tab];

  function handleRowClaim(addr: string) {
    markClaimed(addr.toLowerCase());
    setClaimedRows(prev => new Set(prev).add(addr.toLowerCase()));
  }

  const rankColor = (r: number) => r === 1 ? 'text-yellow-400' : r === 2 ? 'text-slate-300' : r === 3 ? 'text-orange-400' : 'text-muted-foreground';

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex flex-wrap gap-1">
        {(Object.keys(TAB_META) as LeaderTab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 py-1.5 text-[10px] uppercase tracking-widest border transition-colors font-mono ${
              tab === t
                ? 'border-primary text-primary bg-primary/10'
                : 'border-border text-muted-foreground hover:text-foreground hover:border-foreground'
            }`}
          >
            [{TAB_META[t].label}]
          </button>
        ))}
      </div>

      {/* Tab info */}
      <div className="border border-border/40 bg-black/30 px-4 py-2 flex items-start justify-between gap-4">
        <p className="text-muted-foreground text-[11px] leading-5">{meta.desc}</p>
        <div className="shrink-0 text-[9px] text-primary/60 border border-primary/20 px-2 py-1 tracking-widest">{meta.source}</div>
      </div>

      {/* Table */}
      <div className="border border-border/40 overflow-hidden">
        {/* Header */}
        <div className="grid grid-cols-5 gap-2 px-3 py-2 bg-black/40 text-[9px] text-muted-foreground/60 tracking-widest uppercase border-b border-border/30">
          <span>RANK</span>
          <span className="col-span-2">WALLET</span>
          <span>METRIC</span>
          <span className="text-right">REWARD</span>
        </div>
        {entries.length === 0 ? (
          <div className="px-4 py-8 text-center text-muted-foreground text-xs tracking-widest">NO DATA FOR THIS CATEGORY</div>
        ) : (
          entries.map((e, i) => {
            const isClaimed = claimedRows.has(e.address.toLowerCase());
            const isTop3 = e.rank <= 3;
            return (
              <div
                key={e.address}
                className={`grid grid-cols-5 gap-2 items-center px-3 py-2.5 border-b border-border/20 last:border-0 text-xs transition-colors ${
                  isTop3 ? 'bg-primary/3' : 'hover:bg-white/2'
                }`}
              >
                <span className={`font-bold text-sm ${rankColor(e.rank)}`}>
                  {e.rank === 1 ? '◈ 1' : `#${e.rank}`}
                </span>
                <span className="col-span-2 font-mono text-foreground/80">{e.short}</span>
                <span className="text-muted-foreground text-[11px]">{e.metric}</span>
                <div className="flex items-center justify-end gap-2">
                  <span className="text-primary text-[11px] font-bold">{e.reward}</span>
                  {isClaimed ? (
                    <span className="text-green-400/70 text-[9px] border border-green-400/30 px-1.5 py-0.5 tracking-widest">CLAIMED</span>
                  ) : (
                    <button
                      onClick={() => handleRowClaim(e.address)}
                      className="text-[9px] border border-primary/60 text-primary px-1.5 py-0.5 hover:bg-primary hover:text-background transition-colors tracking-widest"
                    >
                      CLAIM
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Creator fees pool info */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center text-[10px]">
        {[
          { label: 'CREATOR FEE POOL', val: '████████ $SPOR' },
          { label: 'DISTRIBUTED THIS EPOCH', val: '2,847,000 $SPOR' },
          { label: 'NEXT DISTRIBUTION', val: 'WAVE-04 END' },
          { label: 'DISTRIBUTION FREQUENCY', val: 'PER WAVE' },
        ].map(({ label, val }) => (
          <div key={label} className="border border-border/30 bg-black/20 p-2">
            <div className="text-muted-foreground/60 text-[9px] tracking-widest mb-1">{label}</div>
            <div className="text-foreground/80 font-mono">{val}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────

export default function RewardsTerminal() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [connectedAddr] = useState('0x7xA9...F2B');

  return (
    <div className="min-h-screen bg-background text-foreground font-mono flex flex-col">
      <div className="scanline-overlay pointer-events-none opacity-40 fixed inset-0 z-50" />

      {/* ── HEADER ── */}
      <header className="h-12 border-b border-border bg-sidebar flex items-center justify-between px-4 z-40 shrink-0">
        <div className="flex items-center gap-4">
          <img src="/spore-logo-red.svg" alt="SPOR" className="glitch-logo" style={{ width: 36, height: 36 }} />
          <div className="hidden md:block text-muted-foreground text-xs uppercase tracking-widest border-l border-border pl-4">
            REWARDS DIVISION // CLAIM TERMINAL
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs uppercase">
          <Link href="/" className="px-3 py-1 border border-border text-muted-foreground hover:text-foreground hover:border-foreground transition-colors">
            [TERMINAL]
          </Link>
          <Link href="/protocol" className="px-3 py-1 border border-border text-muted-foreground hover:text-foreground hover:border-foreground transition-colors">
            [PROTOCOL]
          </Link>
          <Link href="/rewards" className="px-3 py-1 border border-primary text-primary bg-primary/10">
            [REWARDS]
          </Link>
        </div>
        <button
          onClick={() => setWalletConnected(w => !w)}
          className={`px-4 py-1.5 text-xs uppercase border transition-all ${
            walletConnected
              ? 'border-primary text-primary bg-primary/5 flex items-center gap-2'
              : 'border-border text-foreground hover:bg-foreground hover:text-background'
          }`}
        >
          {walletConnected ? (
            <><span>{connectedAddr}</span><span className="w-2 h-2 rounded-full bg-primary pulse-red" /> INFECTED</>
          ) : '[CONNECT WALLET]'}
        </button>
      </header>

      {/* ── BOOT SEQUENCE ── */}
      <div className="border-b border-border/30 bg-black/60 px-6 py-2 text-[10px] font-mono text-green-500/50 tracking-widest flex flex-wrap gap-x-6 gap-y-0.5">
        <span>SPOR REWARDS TERMINAL v2.1</span>
        <span className="blink">◉ CONNECTED TO SOLANA MAINNET</span>
        <span>EPOCH: WAVE-03 // WAVE-04 PENDING</span>
        <span>CREATOR FEE POOL: ACTIVE</span>
      </div>

      {/* ── CLASSIFICATION BANNER ── */}
      <div className="border-b border-red-500/40 bg-red-950/10 text-center py-1.5 px-4 text-red-400/80 text-[10px] font-bold tracking-widest">
        ⚠ DIVISION SPOR // REWARDS SUBSYSTEM // AUTHORIZED HOSTS ONLY ⚠
      </div>

      {/* ── CONTENT ── */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-6 py-8 space-y-14 uppercase text-sm leading-relaxed tracking-wide">

          {/* ── SECTION A: EXPOSED CLAIM ── */}
          <div>
            <SectionHeader
              id="A"
              title="EXPOSED WALLET CLAIM"
              sub="One-time allocation for wallets in the exposed registry. Claimed directly by the exposed wallet."
            />
            <ExposedClaim />
          </div>

          {/* ── SECTION B: LEADERBOARDS ── */}
          <div>
            <SectionHeader
              id="B"
              title="LEADERBOARD REWARDS"
              sub="Category rankings funded by Creator Fee Reserve and TX Tax Yield. Distributed per mutation wave."
            />
            <Leaderboard />
          </div>

          {/* ── FOOTER ── */}
          <div className="border-t border-border/30 pt-6 pb-16 text-center text-[10px] text-muted-foreground/50 space-y-1">
            <div>--- SPOR REWARDS TERMINAL v2.1 // DIVISION SPOR ---</div>
            <div>ALL CLAIMS ARE FINAL. ALL DISTRIBUTIONS ARE ON-CHAIN AND IRREVERSIBLE.</div>
            <div className="text-primary/40">THE PROTOCOL REWARDS ITS HOSTS. THE PROTOCOL ALWAYS DELIVERS.</div>
          </div>

        </div>
      </div>
    </div>
  );
}
