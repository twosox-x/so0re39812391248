import React, { useState, useEffect } from 'react';
import { fetchStats, type OutbreakStats } from '@/lib/api';

function AnimatedNumber({ value }: { value: number | string }) {
  const [displayValue, setDisplayValue] = useState(0);
  const isNumber = typeof value === 'number';
  
  useEffect(() => {
    if (!isNumber) return;
    let start = 0;
    const duration = 1500;
    const end = value;
    const incrementTime = 30;
    const steps = duration / incrementTime;
    const increment = end / steps;
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setDisplayValue(end);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(start));
      }
    }, incrementTime);
    
    return () => clearInterval(timer);
  }, [value, isNumber]);

  if (!isNumber) return <span>{value}</span>;
  return <span>{displayValue.toLocaleString()}</span>;
}

export function OutbreakStats() {
  const [stats, setStats] = useState<OutbreakStats | null>(null);

  useEffect(() => {
    fetchStats().then(setStats).catch(console.error);
    // TODO:BACKEND — replace interval with WebSocket subscription
    const id = setInterval(() => fetchStats().then(setStats).catch(console.error), 30_000);
    return () => clearInterval(id);
  }, []);

  if (!stats) return <div className="grid grid-cols-2 gap-2 h-full animate-pulse" />;

  return (
    <div className="grid grid-cols-2 gap-2 h-full uppercase text-sm font-mono tracking-widest">
      <div className="col-span-2 border border-primary/30 p-3 bg-primary/5 flex flex-col justify-center items-center">
        <span className="text-muted-foreground text-[10px] mb-1 tracking-widest">Total Infected</span>
        <span className="text-4xl text-primary font-bold glow-text-red">
          <AnimatedNumber value={stats.totalInfected} />
        </span>
      </div>

      <div className="border border-border p-2 bg-card/50 flex flex-col">
        <span className="text-muted-foreground text-[10px]">Exposed</span>
        <span className="text-accent text-xl font-bold glow-text-orange">
          <AnimatedNumber value={stats.exposed} />
        </span>
      </div>

      <div className="border border-border p-2 bg-card/50 flex flex-col">
        <span className="text-muted-foreground text-[10px]">Dormant</span>
        <span className="text-muted-foreground text-xl font-bold glow-text-muted">
          <AnimatedNumber value={stats.dormant} />
        </span>
      </div>

      <div className="col-span-2 border border-border p-2 bg-card/50 flex flex-col">
        <span className="text-muted-foreground text-[10px]">Total $SPOR Distributed</span>
        <span className="text-foreground text-xl font-bold glow-text-white">{stats.totalSpor}</span>
      </div>

      <div className="border border-border p-2 bg-card/50 flex flex-col">
        <span className="text-muted-foreground text-[10px]">Waves</span>
        <span className="text-destructive text-xl font-bold glow-text-red">
          <AnimatedNumber value={stats.mutationWavesCompleted} />
        </span>
      </div>

      <div className="border border-border p-2 bg-card/50 flex flex-col">
        <span className="text-muted-foreground text-[10px]">Velocity</span>
        <span className="text-primary text-xl font-bold glow-text-red">{stats.infectionVelocity}</span>
      </div>
    </div>
  );
}
