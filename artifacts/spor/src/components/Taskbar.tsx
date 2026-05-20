import React from 'react';
import { cn } from '@/lib/utils';

export interface TaskbarWindow {
  key: string;
  title: string;
  minimized: boolean;
  visible: boolean;
  onToggle: () => void;
  onFocus: () => void;
}

interface TaskbarProps {
  windows: TaskbarWindow[];
}

export function Taskbar({ windows }: TaskbarProps) {
  const visible = windows.filter(w => w.visible);
  if (visible.length === 0) return null;

  return (
    <div className="h-9 border-t border-border bg-sidebar/90 flex items-center gap-1 px-2 z-50 shrink-0 overflow-x-auto">
      <span className="text-muted-foreground text-[10px] uppercase tracking-widest shrink-0 mr-1 border-r border-border pr-2">
        WINDOWS
      </span>
      {visible.map(w => (
        <button
          key={w.key}
          onClick={() => (w.minimized ? w.onToggle() : w.onFocus())}
          className={cn(
            "flex items-center gap-1.5 px-2 py-1 text-[10px] font-mono uppercase border transition-all shrink-0 max-w-[160px]",
            w.minimized
              ? "border-border/40 text-muted-foreground bg-transparent hover:border-primary/60 hover:text-primary/80"
              : "border-primary/40 text-foreground bg-primary/10 hover:bg-primary/20"
          )}
          title={w.minimized ? `Restore ${w.title}` : `Focus ${w.title}`}
        >
          <span
            className={cn(
              "w-1.5 h-1.5 rounded-full shrink-0",
              w.minimized ? "bg-muted-foreground/50" : "bg-primary animate-pulse"
            )}
          />
          <span className="truncate">{w.title}</span>
        </button>
      ))}
    </div>
  );
}
