import React, { useState, useEffect } from 'react';
import { fetchLeaderboards, type LeaderboardData } from '@/lib/api';
import { cn } from '@/lib/utils';

export function Leaderboards() {
  const [tab, setTab] = useState<'HOLDERS' | 'INFECTORS' | 'INJECTORS'>('HOLDERS');
  const [data, setData] = useState<LeaderboardData | null>(null);

  useEffect(() => {
    fetchLeaderboards().then(setData).catch(console.error);
    // TODO:BACKEND — refresh on each new wave event via WebSocket
    const id = setInterval(() => fetchLeaderboards().then(setData).catch(console.error), 60_000);
    return () => clearInterval(id);
  }, []);

  if (!data) return <div className="flex flex-col h-full animate-pulse" />;

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Infected': return 'text-primary';
      case 'Mutated': return 'text-destructive';
      case 'Exposed': return 'text-accent';
      case 'Dormant': return 'text-muted-foreground';
      default: return 'text-foreground';
    }
  };

  return (
    <div className="flex flex-col h-full uppercase font-mono text-xs">
      <div className="flex border-b border-border mb-3">
        {(['HOLDERS', 'INFECTORS', 'INJECTORS'] as const).map(t => (
          <button 
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "flex-1 py-2 border-b-2 transition-colors",
              tab === t ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        {tab === 'HOLDERS' && (
          <div className="flex flex-col gap-1">
            <div className="grid grid-cols-12 text-muted-foreground mb-2 pb-1 border-b border-border/50">
              <span className="col-span-1">#</span>
              <span className="col-span-5">ADDRESS</span>
              <span className="col-span-4 text-right">BALANCE</span>
              <span className="col-span-2 text-right">STAT</span>
            </div>
            {data.topHolders.map((row, i) => (
              <div key={i} className="grid grid-cols-12 py-1 items-center hover:bg-card">
                <span className={cn("col-span-1", i < 3 ? "text-primary font-bold" : "text-muted-foreground")}>{i + 1}</span>
                <span className="col-span-5 opacity-90">{row.address}</span>
                <span className="col-span-4 text-right">{(row.balance / 1000000).toFixed(1)}M</span>
                <span className={cn("col-span-2 text-right text-[10px]", getStatusColor(row.status))}>{row.status.substring(0,3)}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'INFECTORS' && (
          <div className="flex flex-col gap-1">
            <div className="grid grid-cols-12 text-muted-foreground mb-2 pb-1 border-b border-border/50">
              <span className="col-span-1">#</span>
              <span className="col-span-6">ADDRESS</span>
              <span className="col-span-3 text-right">COUNT</span>
              <span className="col-span-2 text-right">WAVE</span>
            </div>
            {data.topInfectors.map((row, i) => (
              <div key={i} className="grid grid-cols-12 py-1 items-center hover:bg-card">
                <span className={cn("col-span-1", i < 3 ? "text-primary font-bold" : "text-muted-foreground")}>{i + 1}</span>
                <span className="col-span-6 opacity-90">{row.address}</span>
                <span className="col-span-3 text-right text-primary">{row.infectionCount}</span>
                <span className="col-span-2 text-right text-muted-foreground text-[10px]">{row.wave}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'INJECTORS' && (
          <div className="flex flex-col gap-1">
            <div className="grid grid-cols-12 text-muted-foreground mb-2 pb-1 border-b border-border/50">
              <span className="col-span-1">#</span>
              <span className="col-span-5">ADDRESS</span>
              <span className="col-span-4 text-right">INJECTED</span>
              <span className="col-span-2 text-right">TXs</span>
            </div>
            {data.topInjectors.map((row, i) => (
              <div key={i} className="grid grid-cols-12 py-1 items-center hover:bg-card">
                <span className={cn("col-span-1", i < 3 ? "text-primary font-bold" : "text-muted-foreground")}>{i + 1}</span>
                <span className="col-span-5 opacity-90">{row.address}</span>
                <span className="col-span-4 text-right text-accent">{row.injected}</span>
                <span className="col-span-2 text-right text-muted-foreground">{row.times}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
