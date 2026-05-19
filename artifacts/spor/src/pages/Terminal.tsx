import React, { useState } from 'react';
import { Link } from 'wouter';
import { BubbleMap3D } from '@/components/BubbleMap3D';
import { TerminalWindow } from '@/components/TerminalWindow';
import { InfectionFeed } from '@/components/InfectionFeed';
import { OutbreakStats } from '@/components/OutbreakStats';
import { MutationWaves } from '@/components/MutationWaves';
import { Leaderboards } from '@/components/Leaderboards';
import { SystemAlerts } from '@/components/SystemAlerts';
import { MockWallet } from '@/data/mockWallets';
import { cn } from '@/lib/utils';

export default function Terminal() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState<MockWallet | null>(null);
  
  // Z-index management
  const [zIndexMap, setZIndexMap] = useState({
    feed: 10, stats: 10, waves: 10, leaders: 10, alerts: 10, detail: 20
  });
  
  const bringToFront = (key: keyof typeof zIndexMap) => {
    const maxZ = Math.max(...Object.values(zIndexMap));
    setZIndexMap(prev => ({ ...prev, [key]: maxZ + 1 }));
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-background text-foreground font-mono flex flex-col scanline-overlay selection:bg-primary/50">
      {/* TOP BAR */}
      <header className="h-12 border-b border-border bg-sidebar flex items-center justify-between px-4 z-50 shrink-0">
        <div className="flex items-center gap-4">
          <div className="text-primary font-bold text-2xl tracking-widest glitch hover:text-white transition-colors cursor-default">
            $SPOR
          </div>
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
      <main className="flex-1 relative">
        <BubbleMap3D onWalletClick={(w) => {
          setSelectedWallet(w);
          bringToFront('detail');
        }} />

        <TerminalWindow 
          title="INFECTION_FEED.log" 
          defaultPosition={{ x: 20, y: 20 }}
          defaultSize={{ width: 320, height: 400 }}
          zIndex={zIndexMap.feed}
          onClick={() => bringToFront('feed')}
        >
          <InfectionFeed />
        </TerminalWindow>

        <TerminalWindow 
          title="OUTBREAK_STATS.sys" 
          defaultPosition={{ x: window.innerWidth - 340, y: 20 }}
          defaultSize={{ width: 320, height: 280 }}
          zIndex={zIndexMap.stats}
          onClick={() => bringToFront('stats')}
        >
          <OutbreakStats />
        </TerminalWindow>

        <TerminalWindow 
          title="MUTATION_CONTROL.exe" 
          defaultPosition={{ x: 20, y: 440 }}
          defaultSize={{ width: 360, height: 420 }}
          zIndex={zIndexMap.waves}
          onClick={() => bringToFront('waves')}
        >
          <MutationWaves />
        </TerminalWindow>

        <TerminalWindow 
          title="GLOBAL_RANKINGS.dat" 
          defaultPosition={{ x: window.innerWidth - 380, y: 320 }}
          defaultSize={{ width: 360, height: 440 }}
          zIndex={zIndexMap.leaders}
          onClick={() => bringToFront('leaders')}
        >
          <Leaderboards />
        </TerminalWindow>

        <TerminalWindow 
          title="SYSTEM_ALERTS" 
          defaultPosition={{ x: window.innerWidth / 2 - 190, y: 20 }}
          defaultSize={{ width: 380, height: 250 }}
          zIndex={zIndexMap.alerts}
          onClick={() => bringToFront('alerts')}
        >
          <SystemAlerts />
        </TerminalWindow>

        {selectedWallet && (
          <TerminalWindow 
            title={`NODE_DETAIL_${selectedWallet.shortAddress}`}
            defaultPosition={{ x: window.innerWidth / 2 - 200, y: window.innerHeight / 2 - 250 }}
            defaultSize={{ width: 400, height: 400 }}
            onClose={() => setSelectedWallet(null)}
            zIndex={zIndexMap.detail}
            onClick={() => bringToFront('detail')}
            className="border-primary"
          >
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
                  <div className="font-bold text-lg text-primary">{selectedWallet.infectedBy || 'N/A'}</div>
                </div>
              </div>
              
              <div className="mt-auto grid grid-cols-2 gap-2">
                <button className="py-2 border border-border hover:bg-muted text-foreground transition-colors">
                  TRACE LINEAGE
                </button>
                <button className="py-2 border border-destructive bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground transition-colors">
                  FLAG TARGET
                </button>
              </div>
            </div>
          </TerminalWindow>
        )}
      </main>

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
