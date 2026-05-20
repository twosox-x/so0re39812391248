import React, { useState, useMemo, useCallback } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Link } from 'wouter';
import { BubbleMap3D } from '@/components/BubbleMap3D';
import { TerminalWindow } from '@/components/TerminalWindow';
import { Taskbar, TaskbarWindow } from '@/components/Taskbar';
import { InfectionFeed } from '@/components/InfectionFeed';
import { OutbreakStats } from '@/components/OutbreakStats';
import { MutationWaves } from '@/components/MutationWaves';
import { Leaderboards } from '@/components/Leaderboards';
import { SystemAlerts } from '@/components/SystemAlerts';
import { mockWallets, MockWallet } from '@/data/mockWallets';
import { cn } from '@/lib/utils';

type WindowKey = 'feed' | 'stats' | 'waves' | 'leaders' | 'alerts' | 'detail';

const WINDOW_TITLES: Record<WindowKey, string> = {
  feed: 'INFECTION_FEED.log',
  stats: 'OUTBREAK_STATS.sys',
  waves: 'MUTATION_CONTROL.exe',
  leaders: 'GLOBAL_RANKINGS.dat',
  alerts: 'SYSTEM_ALERTS',
  detail: 'NODE_DETAIL',
};

const MOBILE_TABS: { key: Exclude<WindowKey, 'detail'>; label: string }[] = [
  { key: 'stats',   label: 'STATS'  },
  { key: 'feed',    label: 'FEED'   },
  { key: 'waves',   label: 'WAVES'  },
  { key: 'leaders', label: 'RANKS'  },
  { key: 'alerts',  label: 'ALERTS' },
];

export default function Terminal() {
  const isMobile = useIsMobile();
  const [walletConnected, setWalletConnected] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState<MockWallet | null>(null);
  const [activeTab, setActiveTab] = useState<Exclude<WindowKey, 'detail'>>('stats');

  const [zIndexMap, setZIndexMap] = useState<Record<WindowKey, number>>({
    feed: 10, stats: 10, waves: 10, leaders: 10, alerts: 10, detail: 20,
  });

  const [minimizedMap, setMinimizedMap] = useState<Record<WindowKey, boolean>>({
    feed: false, stats: false, waves: false, leaders: false, alerts: false, detail: false,
  });

  const bringToFront = useCallback((key: WindowKey) => {
    setZIndexMap(prev => {
      const maxZ = Math.max(...Object.values(prev));
      return { ...prev, [key]: maxZ + 1 };
    });
  }, []);

  const toggleMinimize = useCallback((key: WindowKey) => {
    setMinimizedMap(prev => {
      const next = !prev[key];
      if (!next) bringToFront(key);
      return { ...prev, [key]: next };
    });
  }, [bringToFront]);

  const pos = useMemo(() => ({
    statsX: window.innerWidth - 340,
    leadersX: window.innerWidth - 380,
    alertsX: window.innerWidth / 2 - 190,
    detailX: window.innerWidth / 2 - 200,
    detailY: window.innerHeight / 2 - 250,
  }), []);

  const navigateToParent = useCallback((wallet: MockWallet) => {
    if (!wallet.infectedById) return;
    const parent = mockWallets.find(w => w.id === wallet.infectedById);
    if (parent) {
      setSelectedWallet(parent);
      setMinimizedMap(prev => ({ ...prev, detail: false }));
      bringToFront('detail');
    }
  }, [bringToFront]);

  const taskbarWindows = useMemo((): TaskbarWindow[] => {
    const base: TaskbarWindow[] = (
      ['feed', 'stats', 'waves', 'leaders', 'alerts'] as WindowKey[]
    ).map(key => ({
      key,
      title: WINDOW_TITLES[key],
      minimized: minimizedMap[key],
      visible: true,
      onToggle: () => toggleMinimize(key),
      onFocus: () => bringToFront(key),
    }));
    if (selectedWallet) {
      base.push({
        key: 'detail',
        title: `NODE_${selectedWallet.shortAddress}`,
        minimized: minimizedMap.detail,
        visible: true,
        onToggle: () => toggleMinimize('detail'),
        onFocus: () => bringToFront('detail'),
      });
    }
    return base;
  }, [minimizedMap, selectedWallet, toggleMinimize, bringToFront]);

  // ── MOBILE LAYOUT ────────────────────────────────────────────────────────
  if (isMobile) {
    return (
      <div className="h-[100dvh] w-screen overflow-hidden bg-background text-foreground font-mono flex flex-col scanline-overlay">
        {/* Header */}
        <header className="h-11 border-b border-border bg-sidebar flex items-center justify-between px-3 z-50 shrink-0">
          <div className="flex items-center gap-2">
            <img src="/spore-logo-red.svg" alt="SPOR" className="glitch-logo" style={{ width: 26, height: 26 }} />
            <span className="text-[9px] text-muted-foreground uppercase tracking-widest hidden xs:block">SPOR</span>
          </div>
          <div className="flex items-center gap-1 text-[9px] uppercase">
            <Link href="/protocol" className="px-2 py-1 border border-border text-muted-foreground">[PROTOCOL]</Link>
            <Link href="/rewards" className="px-2 py-1 border border-border text-muted-foreground">[REWARDS]</Link>
          </div>
          <button
            onClick={() => setWalletConnected(!walletConnected)}
            className={cn(
              "px-2 py-1 text-[9px] uppercase border transition-all",
              walletConnected ? "border-primary text-primary" : "border-border text-foreground"
            )}
          >
            {walletConnected ? '● LIVE' : '[CONNECT]'}
          </button>
        </header>

        {/* 2D Map — fixed height */}
        <div className="relative bg-black shrink-0" style={{ height: '38vh' }}>
          <BubbleMap3D onWalletClick={(w) => setSelectedWallet(w)} />
          <div className="absolute bottom-1 left-2 text-[8px] text-primary/40 font-mono pointer-events-none uppercase tracking-widest">
            TAP NODE FOR DETAIL
          </div>
        </div>

        {/* Tab bar */}
        <div className="flex border-t border-b border-border bg-sidebar shrink-0">
          {MOBILE_TABS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={cn(
                "flex-1 py-2 text-[9px] uppercase font-mono border-b-2 transition-colors tracking-wider",
                activeTab === key
                  ? "border-primary text-primary bg-primary/5"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Panel content */}
        <div className="flex-1 overflow-y-auto p-3 min-h-0">
          {activeTab === 'stats'   && <OutbreakStats />}
          {activeTab === 'feed'    && <InfectionFeed />}
          {activeTab === 'waves'   && <MutationWaves />}
          {activeTab === 'leaders' && <Leaderboards />}
          {activeTab === 'alerts'  && <SystemAlerts />}
        </div>

        {/* Wallet detail — fullscreen overlay */}
        {selectedWallet && (
          <div className="absolute inset-0 z-[200] bg-background/98 flex flex-col overflow-y-auto">
            <div className="sticky top-0 bg-sidebar border-b border-border px-4 py-3 flex items-center justify-between z-10 shrink-0">
              <span className="text-primary text-xs font-bold uppercase tracking-widest">NODE_DETAIL</span>
              <button
                onClick={() => setSelectedWallet(null)}
                className="px-3 py-1.5 border border-border text-muted-foreground hover:text-foreground text-xs uppercase tracking-widest"
              >
                ✕ CLOSE
              </button>
            </div>
            <div className="flex flex-col gap-3 p-4 uppercase text-sm flex-1">
              <div className="bg-card/50 p-3 border border-border">
                <div className="text-xs text-muted-foreground mb-1">FULL ADDRESS</div>
                <div className="text-primary break-all text-xs">{selectedWallet.address}</div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-card/50 p-3 border border-border">
                  <div className="text-xs text-muted-foreground mb-1">STATUS</div>
                  <div className="font-bold" style={{
                    color: selectedWallet.status === 'Infected' ? 'hsl(var(--primary))' :
                      selectedWallet.status === 'Exposed' ? 'hsl(var(--accent))' :
                      selectedWallet.status === 'Mutated' ? 'hsl(var(--destructive))' :
                      'hsl(var(--muted-foreground))'
                  }}>{selectedWallet.status}</div>
                </div>
                <div className="bg-card/50 p-3 border border-border">
                  <div className="text-xs text-muted-foreground mb-1">BALANCE</div>
                  <div className="font-bold">{selectedWallet.sporBalance.toLocaleString()}</div>
                </div>
                <div className="bg-card/50 p-3 border border-border">
                  <div className="text-xs text-muted-foreground mb-1">GENERATION</div>
                  <div className="font-bold">GEN-{selectedWallet.infectionGen}</div>
                </div>
                <div className="bg-card/50 p-3 border border-border">
                  <div className="text-xs text-muted-foreground mb-1">INFECTED BY</div>
                  {selectedWallet.infectedById ? (
                    <button
                      onClick={() => navigateToParent(selectedWallet!)}
                      className="font-bold text-primary hover:underline text-left"
                    >
                      {selectedWallet.infectedBy}
                    </button>
                  ) : (
                    <div className="font-bold text-primary">{selectedWallet.infectedBy || 'GENESIS'}</div>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-auto pt-4">
                <button
                  onClick={() => navigateToParent(selectedWallet!)}
                  disabled={!selectedWallet.infectedById}
                  className="py-3 border border-border hover:bg-muted text-foreground transition-colors disabled:opacity-40 text-xs tracking-widest"
                >
                  TRACE LINEAGE
                </button>
                <button className="py-3 border border-destructive bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground transition-colors text-xs tracking-widest">
                  FLAG TARGET
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── DESKTOP LAYOUT ───────────────────────────────────────────────────────
  return (
    <div className="h-screen w-screen overflow-hidden bg-background text-foreground font-mono flex flex-col scanline-overlay selection:bg-primary/50">
      {/* TOP BAR */}
      <header className="h-12 border-b border-border bg-sidebar flex items-center justify-between px-4 z-50 shrink-0">
        <div className="flex items-center gap-4">
          <img
            src="/spore-logo-red.svg"
            alt="SPOR"
            className="glitch-logo"
            style={{ width: 36, height: 36 }}
          />
          <div className="hidden md:block text-muted-foreground text-xs uppercase tracking-widest border-l border-border pl-4">
            ON-CHAIN INFECTION PROTOCOL
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs uppercase">
          <Link href="/" className="px-3 py-1 border border-primary text-primary bg-primary/10 hover:bg-primary hover:text-primary-foreground transition-colors">
            [TERMINAL]
          </Link>
          <Link href="/protocol" className="px-3 py-1 border border-border text-muted-foreground hover:text-foreground hover:border-foreground transition-colors">
            [PROTOCOL]
          </Link>
          <Link href="/rewards" className="px-3 py-1 border border-border text-muted-foreground hover:text-foreground hover:border-foreground transition-colors">
            [REWARDS]
          </Link>
        </div>

        <div>
          <button
            onClick={() => setWalletConnected(!walletConnected)}
            className={cn(
              "px-4 py-1.5 text-xs uppercase border transition-all",
              walletConnected
                ? "border-primary text-primary bg-primary/5 flex items-center gap-2"
                : "border-border text-foreground hover:bg-foreground hover:text-background"
            )}
          >
            {walletConnected ? (
              <><span>0x7xA9...F2B</span> <span className="w-2 h-2 rounded-full bg-primary pulse-red"></span> INFECTED</>
            ) : (
              "[CONNECT WALLET]"
            )}
          </button>
        </div>
      </header>

      {/* CENTER WORKSPACE */}
      <main className="flex-1 relative overflow-hidden">
        <BubbleMap3D onWalletClick={(w) => {
          setSelectedWallet(w);
          setMinimizedMap(prev => ({ ...prev, detail: false }));
          bringToFront('detail');
        }} />

        <TerminalWindow
          title={WINDOW_TITLES.feed}
          defaultPosition={{ x: 20, y: 20 }}
          defaultSize={{ width: 320, height: 400 }}
          zIndex={zIndexMap.feed}
          minimized={minimizedMap.feed}
          onClose={() => toggleMinimize('feed')}
          onClick={() => bringToFront('feed')}
        >
          <InfectionFeed />
        </TerminalWindow>

        <TerminalWindow
          title={WINDOW_TITLES.stats}
          defaultPosition={{ x: pos.statsX, y: 20 }}
          defaultSize={{ width: 320, height: 280 }}
          zIndex={zIndexMap.stats}
          minimized={minimizedMap.stats}
          onClose={() => toggleMinimize('stats')}
          onClick={() => bringToFront('stats')}
        >
          <OutbreakStats />
        </TerminalWindow>

        <TerminalWindow
          title={WINDOW_TITLES.waves}
          defaultPosition={{ x: 20, y: 440 }}
          defaultSize={{ width: 360, height: 420 }}
          zIndex={zIndexMap.waves}
          minimized={minimizedMap.waves}
          onClose={() => toggleMinimize('waves')}
          onClick={() => bringToFront('waves')}
        >
          <MutationWaves />
        </TerminalWindow>

        <TerminalWindow
          title={WINDOW_TITLES.leaders}
          defaultPosition={{ x: pos.leadersX, y: 320 }}
          defaultSize={{ width: 360, height: 440 }}
          zIndex={zIndexMap.leaders}
          minimized={minimizedMap.leaders}
          onClose={() => toggleMinimize('leaders')}
          onClick={() => bringToFront('leaders')}
        >
          <Leaderboards />
        </TerminalWindow>

        <TerminalWindow
          title={WINDOW_TITLES.alerts}
          defaultPosition={{ x: pos.alertsX, y: 20 }}
          defaultSize={{ width: 380, height: 250 }}
          zIndex={zIndexMap.alerts}
          minimized={minimizedMap.alerts}
          onClose={() => toggleMinimize('alerts')}
          onClick={() => bringToFront('alerts')}
        >
          <SystemAlerts />
        </TerminalWindow>

        <TerminalWindow
            title={selectedWallet ? `NODE_DETAIL_${selectedWallet.shortAddress}` : 'NODE_DETAIL'}
            defaultPosition={{ x: pos.detailX, y: pos.detailY }}
            defaultSize={{ width: 400, height: 400 }}
            onClose={() => { setSelectedWallet(null); setMinimizedMap(prev => ({ ...prev, detail: false })); }}
            minimized={!selectedWallet || minimizedMap.detail}
            zIndex={zIndexMap.detail}
            onClick={() => bringToFront('detail')}
            className="border-primary"
          >
            {selectedWallet && (
            <div className="flex flex-col gap-4 uppercase font-mono text-sm h-full">
              <div className="bg-card/50 p-4 border border-border">
                <div className="text-xs text-muted-foreground mb-1">FULL ADDRESS</div>
                <div className="text-primary break-all">{selectedWallet.address}</div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-card/50 p-4 border border-border">
                  <div className="text-xs text-muted-foreground mb-1">STATUS</div>
                  <div className="font-bold text-lg" style={{
                    color: selectedWallet.status === 'Infected' ? 'hsl(var(--primary))' :
                      selectedWallet.status === 'Exposed' ? 'hsl(var(--accent))' :
                      selectedWallet.status === 'Mutated' ? 'hsl(var(--destructive))' :
                      'hsl(var(--muted-foreground))'
                  }}>{selectedWallet.status}</div>
                </div>
                <div className="bg-card/50 p-4 border border-border">
                  <div className="text-xs text-muted-foreground mb-1">BALANCE</div>
                  <div className="font-bold text-lg">{selectedWallet.sporBalance.toLocaleString()}</div>
                </div>
                <div className="bg-card/50 p-4 border border-border">
                  <div className="text-xs text-muted-foreground mb-1">GENERATION</div>
                  <div className="font-bold text-lg">GEN-{selectedWallet.infectionGen}</div>
                </div>
                <div className="bg-card/50 p-4 border border-border">
                  <div className="text-xs text-muted-foreground mb-1">INFECTED BY</div>
                  {selectedWallet.infectedById ? (
                    <button
                      onClick={() => navigateToParent(selectedWallet!)}
                      className="font-bold text-lg text-primary hover:underline hover:text-primary/80 transition-colors text-left"
                      title="View parent wallet"
                    >
                      {selectedWallet.infectedBy}
                    </button>
                  ) : (
                    <div className="font-bold text-lg text-primary">{selectedWallet.infectedBy || 'GENESIS'}</div>
                  )}
                </div>
              </div>

              <div className="mt-auto grid grid-cols-2 gap-2">
                <button
                  onClick={() => navigateToParent(selectedWallet!)}
                  disabled={!selectedWallet.infectedById}
                  className="py-2 border border-border hover:bg-muted text-foreground transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  TRACE LINEAGE
                </button>
                <button className="py-2 border border-destructive bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground transition-colors">
                  FLAG TARGET
                </button>
              </div>
            </div>
            )}
          </TerminalWindow>
      </main>

      {/* TASKBAR */}
      <Taskbar windows={taskbarWindows} />

      {/* BOTTOM STATUS BAR */}
      <footer className="h-8 border-t border-border bg-sidebar flex items-center justify-between px-4 z-50 shrink-0 text-[10px] uppercase text-muted-foreground">
        <div className="flex items-center gap-4">
          <span className="flex gap-2">NETWORK: <span className="text-foreground">SOLANA</span></span>
          <span className="text-border">|</span>
          <span className="flex gap-2">INFECTION STATE: <span className="text-primary font-bold">ACTIVE</span></span>
          <span className="text-border">|</span>
          <span className="flex gap-2">CURRENT WAVE: <span className="text-destructive font-bold">WAVE-04</span></span>
          <span className="text-border">|</span>
          <span className="flex gap-2">HOSTS ONLINE: <span className="text-foreground">2,841</span></span>
        </div>
        <div className="flex items-center gap-2 text-primary">
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
          <span className="blink font-bold tracking-widest">LIVE OUTBREAK</span>
        </div>
      </footer>
    </div>
  );
}
