import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Alert {
  id: string;
  msg: string;
}

const alertTypes = [
  "CONTAINMENT FAILURE", 
  "NEW CLUSTER DETECTED", 
  "DORMANT HOST REACTIVATED", 
  "MUTATION WAVE ARMED", 
  "EXPOSURE THRESHOLD EXCEEDED", 
  "CRITICAL: HOST DENSITY RISING"
];

export function SystemAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    const int = setInterval(() => {
      if (Math.random() > 0.3) {
        const newAlert = {
          id: Date.now().toString(),
          msg: alertTypes[Math.floor(Math.random() * alertTypes.length)]
        };
        setAlerts(prev => [newAlert, ...prev].slice(0, 5));
        
        // Auto remove after 10s
        setTimeout(() => {
          setAlerts(curr => curr.filter(a => a.id !== newAlert.id));
        }, 10000);
      }
    }, 6000);
    return () => clearInterval(int);
  }, []);

  if (alerts.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground font-mono text-sm uppercase opacity-50">
        System Nominal
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 h-full uppercase font-mono text-xs">
      {alerts.map(alert => (
        <div key={alert.id} className="relative bg-destructive/20 border border-destructive text-destructive-foreground p-3 animate-in fade-in slide-in-from-top-2">
          <div className="absolute inset-0 bg-destructive/10 blink pointer-events-none"></div>
          <div className="relative z-10 flex justify-between items-start">
            <span className="font-bold text-shadow tracking-widest text-white">[WARNING]: {alert.msg}</span>
            <button onClick={() => setAlerts(curr => curr.filter(a => a.id !== alert.id))} className="hover:text-white ml-2">
              <X size={14} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
