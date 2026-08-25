import * as React from 'react';
import { cn } from '../primitives/cn';

export interface EvidenceRowProps {
  id: string;
  type: string;
  title: string;
  sessionOffset?: number;
  isSelected?: boolean;
  onSelect?: (id: string) => void;
  index?: number;
  totalCount?: number;
  className?: string;
}

export function EvidenceRow({
  id,
  type,
  title,
  sessionOffset,
  isSelected = false,
  onSelect,
  index,
  totalCount: _totalCount,
  className,
}: EvidenceRowProps) {
  const handleClick = () => {
    onSelect?.(id);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect?.(id);
    }
  };

  const formattedOffset =
    sessionOffset !== undefined ? `${(sessionOffset / 1000).toFixed(2)}s` : undefined;

  return (
    <div
      id={`evidence-row-${id}`}
      role="row"
      aria-selected={isSelected}
      aria-rowindex={index !== undefined ? index + 1 : undefined}
      tabIndex={isSelected ? 0 : -1}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={cn(
        'px-4 py-2 border-b border-border cursor-pointer text-sm flex items-center justify-between transition-colors outline-none focus-visible:ring-[var(--focus-width)] focus-visible:ring-[var(--color-focus)]',
        isSelected ? 'bg-surface-subtle font-medium' : 'hover:bg-surface-subtle/50',
        className
      )}
    >
      <div role="gridcell" className="flex items-center gap-2 min-w-0 flex-1">
        <span className="font-medium text-text uppercase text-xs tracking-wider shrink-0">{type}</span>
        <span className="truncate text-text-muted">{title}</span>
      </div>
      {formattedOffset && (
        <div role="gridcell" className="text-xs text-text-muted shrink-0 ml-2 font-mono">
          {formattedOffset}
        </div>
      )}
    </div>
  );
}
