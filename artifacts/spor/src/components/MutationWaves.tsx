import React, { useState } from 'react';
import { mockStats } from '@/data/mockEvents';

export function MutationWaves() {
  const [fakeModal, setFakeModal] = useState<string | null>(null);

  return (
    <div className="flex flex-col h-full uppercase font-mono tracking-wider text-sm gap-4">
      <div className="text-center">
        <h3 className="text-destructive font-bold text-xl glitch mb-1">{mockStats.currentWave} PENDING</h3>
        <p className="text-muted-foreground text-xs">MUTATION IMMINENT</p>
      </div>

      <div className="border border-border p-3 bg-card/30">
        <div className="flex justify-between mb-2">
          <span className="text-xs text-muted-foreground">COUNTDOWN:</span>
          <span className="text-primary font-bold">{mockStats.nextWaveCountdown}</span>
        </div>
        <div className="flex justify-between mb-1">
          <span className="text-xs text-muted-foreground">FUNDING POOL:</span>
          <span className="text-accent">{mockStats.waveProgress}%</span>
        </div>
        <div className="h-2 w-full bg-muted border border-border">
          <div className="h-full bg-accent" style={{ width: `${mockStats.waveProgress}%` }}></div>
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        <span className="text-xs text-muted-foreground mb-2">TARGET QUEUE:</span>
        <div className="flex-1 overflow-y-auto border border-border bg-card/20 p-2 text-xs">
          {mockStats.targetQueue.map((addr, i) => (
            <div key={i} className="py-1 border-b border-border/50 flex justify-between">
              <span className="text-foreground opacity-80">{addr}</span>
              <span className="text-destructive">TARGETED</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mt-2">
        <button onClick={() => setFakeModal('INJECT')} className="border border-primary text-primary hover:bg-primary hover:text-primary-foreground text-xs py-2 transition-colors">
          INJECT SOL
        </button>
        <button onClick={() => setFakeModal('DONATE')} className="border border-accent text-accent hover:bg-accent hover:text-accent-foreground text-xs py-2 transition-colors">
          DONATE SPOR
        </button>
        <button onClick={() => setFakeModal('TARGET')} className="border border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground text-xs py-2 transition-colors">
          SUBMIT TARGET
        </button>
      </div>

      {fakeModal && (
        <div className="absolute inset-0 bg-background/95 z-50 flex flex-col p-4 border border-primary">
          <h4 className="text-primary mb-4">{fakeModal}_PROTOCOL_INITIATED</h4>
          <p className="text-muted-foreground text-xs mb-4">Awaiting signature...</p>
          <div className="mt-auto flex gap-2">
            <button onClick={() => setFakeModal(null)} className="flex-1 border border-border py-2 text-muted-foreground hover:bg-muted">CANCEL</button>
            <button onClick={() => {
              alert('Tx Sent (Mock)');
              setFakeModal(null);
            }} className="flex-1 bg-primary text-primary-foreground py-2">SIGN TX</button>
          </div>
        </div>
      )}
    </div>
  );
}
