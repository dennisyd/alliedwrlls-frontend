import { useEffect } from 'react';

type Handler = (event: KeyboardEvent) => void;

export const useHotkeys = (bindings: Record<string, Handler>) => {
  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      const combo = [
        event.ctrlKey ? 'ctrl' : null,
        event.metaKey ? 'meta' : null,
        event.altKey ? 'alt' : null,
        event.shiftKey ? 'shift' : null,
        event.key.toLowerCase()
      ]
        .filter(Boolean)
        .join('+');
      const handler = bindings[combo] ?? bindings[event.key.toLowerCase()];
      if (handler) {
        event.preventDefault();
        handler(event);
      }
    };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [bindings]);
};
