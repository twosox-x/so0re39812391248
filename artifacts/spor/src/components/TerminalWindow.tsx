import React, { useRef } from 'react';
import Draggable from 'react-draggable';
import { Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TerminalWindowProps {
  title: string;
  children: React.ReactNode;
  defaultPosition?: { x: number; y: number };
  defaultSize?: { width: number; height: number };
  onClose?: () => void;
  minimized?: boolean;
  className?: string;
  zIndex?: number;
  onClick?: () => void;
}

export function TerminalWindow({
  title,
  children,
  defaultPosition = { x: 0, y: 0 },
  defaultSize = { width: 300, height: 400 },
  onClose,
  minimized = false,
  className,
  zIndex = 10,
  onClick
}: TerminalWindowProps) {
  const nodeRef = useRef<HTMLDivElement>(null);

  return (
    <Draggable
      nodeRef={nodeRef}
      handle=".window-handle"
      defaultPosition={defaultPosition}
      bounds="parent"
    >
      <div
        ref={nodeRef}
        onClick={onClick}
        className={cn(
          "absolute flex flex-col bg-background/95 backdrop-blur-sm border border-border",
          "shadow-[0_0_8px_rgba(220,20,20,0.4)]",
          className
        )}
        style={{
          width: defaultSize.width,
          height: defaultSize.height,
          zIndex,
          visibility: minimized ? 'hidden' : 'visible',
          pointerEvents: minimized ? 'none' : undefined,
        }}
      >
        <div className="window-handle bg-border/50 px-2 py-1 flex items-center justify-between cursor-move select-none">
          <span className="text-foreground text-xs font-bold tracking-widest uppercase truncate flex-1 mr-2">{title}</span>
          {onClose && (
            <button
              onClick={(e) => { e.stopPropagation(); onClose(); }}
              className="text-foreground/70 hover:text-primary hover:bg-primary/20 transition-colors p-0.5 shrink-0"
              title="Close"
            >
              <Minus size={12} />
            </button>
          )}
        </div>
        <div className="window-content flex-1 overflow-y-auto p-3">
          {children}
        </div>
      </div>
    </Draggable>
  );
}
