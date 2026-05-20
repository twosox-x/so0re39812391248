import React, { useEffect, useState, useRef } from 'react';
import { fetchEvents } from '@/lib/api';
import { type InfectionEvent } from '@/data/mockEvents';
import { cn } from '@/lib/utils';

export function InfectionFeed() {
  const [events, setEvents] = useState<InfectionEvent[]>([]);
  const feedEndRef = useRef<HTMLDivElement>(null);
  const cachedRef = useRef<InfectionEvent[]>([]);

  useEffect(() => {
    fetchEvents(20).then(data => {
      setEvents(data);
      cachedRef.current = data;
    }).catch(console.error);

    // TODO:BACKEND — replace polling with WebSocket for live feed
    const interval = setInterval(() => {
      const pool = cachedRef.current;
      if (!pool.length) return;
      const next = pool[Math.floor(Math.random() * pool.length)];
      const newEvent = { ...next, id: `evt-${Date.now()}` };
      setEvents(prev => [newEvent, ...prev].slice(0, 50));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const getColorClass = (type: string) => {
    switch (type) {
      case 'infection': return 'text-primary border-primary bg-primary/10';
      case 'exposure': return 'text-accent border-accent bg-accent/10';
      case 'dormancy': return 'text-muted-foreground border-muted bg-muted/20';
      case 'mutation': return 'text-destructive border-destructive bg-destructive/10';
      case 'alert': return 'text-destructive border-destructive bg-destructive/20 blink pulse-red';
      default: return 'text-foreground border-border';
    }
  };

  return (
    <div className="flex flex-col gap-2 h-full text-xs font-mono uppercase">
      {events.map((evt, i) => (
        <div 
          key={evt.id} 
          className={cn(
            "p-2 border-l-2 flex flex-col gap-1 transition-all duration-300",
            getColorClass(evt.type),
            i === 0 ? "animate-in slide-in-from-top-4 fade-in" : ""
          )}
        >
          <div className="flex justify-between opacity-70">
            <span>{new Date(evt.timestamp).toLocaleTimeString()}</span>
            <span>[{evt.wave}]</span>
          </div>
          <div className="font-bold tracking-wide">{evt.message}</div>
        </div>
      ))}
      <div ref={feedEndRef} />
    </div>
  );
}
