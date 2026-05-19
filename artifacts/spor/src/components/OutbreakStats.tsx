import React, { useState, useEffect } from 'react';
import { mockStats } from '@/data/mockEvents';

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
  return (
    <div className="grid grid-cols-2 gap-3 h-full uppercase text-sm font-mono tracking-widest">
      <div className="col-span-2 border border-border p-3 bg-card/50 flex flex-col justify-center items-center">
        <span className="text-muted-foreground text-xs mb-1">Total Infected</span>
        <span className="text-3xl text-primary font-bold pulse-red text-shadow"><AnimatedNumber value={mockStats.totalInfected} /></span>
      </div>
      
      <div className="border border-border p-2 bg-card/50 flex flex-col">
        <span className="text-muted-foreground text-[10px]">Exposed</span>
        <span className="text-accent text-lg"><AnimatedNumber value={mockStats.exposed} /></span>
      </div>
      
      <div className="border border-border p-2 bg-card/50 flex flex-col">
        <span className="text-muted-foreground text-[10px]">Dormant</span>
        <span className="text-muted-foreground text-lg"><AnimatedNumber value={mockStats.dormant} /></span>
      </div>
      
      <div className="col-span-2 border border-border p-2 bg-card/50 flex flex-col">
        <span className="text-muted-foreground text-[10px]">Total $SPOR Distributed</span>
        <span className="text-foreground text-xl">{mockStats.totalSpor}</span>
      </div>
      
      <div className="border border-border p-2 bg-card/50 flex flex-col">
        <span className="text-muted-foreground text-[10px]">Waves</span>
        <span className="text-destructive text-lg"><AnimatedNumber value={mockStats.mutationWavesCompleted} /></span>
      </div>
      
      <div className="border border-border p-2 bg-card/50 flex flex-col">
        <span className="text-muted-foreground text-[10px]">Velocity</span>
        <span className="text-primary text-lg">{mockStats.infectionVelocity}</span>
      </div>
    </div>
  );
}
