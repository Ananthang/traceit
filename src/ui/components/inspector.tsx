export interface InspectorProps {
  selectedEvent?: {
    id?: string;
    type?: string;
    title?: string;
    timestamp?: number;
    data?: Record<string, unknown> | unknown;
    payload?: unknown;
    [key: string]: unknown;
  } | null;
  onSeek?: (timestamp: number) => void;
}

export function Inspector({ selectedEvent, onSeek }: InspectorProps = {}) {
  if (!selectedEvent) {
    return (
      <div className="h-64 border-t border-border p-4" role="region" aria-label="Event inspector">
        <h3 className="font-medium mb-2">Inspector</h3>
        <div className="text-sm text-muted-foreground">Select an event to view details.</div>
      </div>
    );
  }

  return (
    <div className="h-64 border-t border-border p-4 overflow-y-auto" role="region" aria-label="Event inspector">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-medium">Inspector</h3>
        {selectedEvent.timestamp !== undefined && onSeek && (
          <button
            type="button"
            className="text-xs text-primary hover:text-primary/80 underline"
            onClick={() => onSeek(selectedEvent.timestamp!)}
          >
            Seek to time
          </button>
        )}
      </div>
      <div className="space-y-2 text-sm">
        {selectedEvent.id && (
          <div>
            <span className="text-muted-foreground">ID:</span> <span className="font-mono">{selectedEvent.id}</span>
          </div>
        )}
        {selectedEvent.type && (
          <div>
            <span className="text-muted-foreground">Type:</span> <span className="capitalize">{selectedEvent.type}</span>
          </div>
        )}
        {selectedEvent.title && (
          <div>
            <span className="text-muted-foreground">Title:</span> <span>{selectedEvent.title}</span>
          </div>
        )}
        {selectedEvent.timestamp !== undefined && (
          <div>
            <span className="text-muted-foreground">Timestamp:</span> <span>{selectedEvent.timestamp}ms</span>
          </div>
        )}
        {selectedEvent.data !== undefined && (
          <div>
            <span className="text-muted-foreground">Details:</span>
            <pre className="mt-1 p-2 bg-muted rounded text-xs overflow-x-auto text-foreground">
              {JSON.stringify(selectedEvent.data, null, 2)}
            </pre>
          </div>
        )}
        {selectedEvent.payload !== undefined && selectedEvent.data === undefined && (
          <div>
            <span className="text-muted-foreground">Payload:</span>
            <pre className="mt-1 p-2 bg-muted rounded text-xs overflow-x-auto text-foreground">
              {JSON.stringify(selectedEvent.payload, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
