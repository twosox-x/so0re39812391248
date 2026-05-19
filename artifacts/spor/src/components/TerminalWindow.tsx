import React, { useRef, useState } from 'react';
import Draggable from 'react-draggable';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TerminalWindowProps {
  title: string;
  children: React.ReactNode;
  defaultPosition?: { x: number; y: number };
  defaultSize?: { width: number; height: number };
  onClose?: () => void;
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
        style={{ width: defaultSize.width, height: defaultSize.height, zIndex }}
      >
        <div className="window-handle bg-border/50 px-2 py-1 flex items-center justify-between cursor-move">
          <span className="text-foreground text-xs font-bold tracking-widest uppercase">{title}</span>
          {onClose && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }} 
              className="text-foreground/70 hover:text-foreground hover:bg-destructive/50 transition-colors p-0.5"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <div className="flex-1 overflow-y-auto p-3 relative">
          <div className="scanline-overlay pointer-events-none opacity-50 absolute inset-0"></div>
          {children}
        </div>
      </div>
    </Draggable>
  );
}
