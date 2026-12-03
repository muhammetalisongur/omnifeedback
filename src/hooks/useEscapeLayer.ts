/**
 * useEscapeLayer hook - Escape for stacked layers (modals, drawers, sheets,
 * dialogs). Only the newest open layer reacts to Escape, so one key press
 * closes one layer instead of every layer that listens on document.
 *
 * Public building block: custom adapters and your own overlays use it to
 * join the same stack as the library's overlays (with `useFocusTrap` for
 * focus).
 */

import { useEffect, useRef } from 'react';

/**
 * Tokens of the open layers, oldest first. The last one is the topmost.
 */
const openLayers: object[] = [];

/**
 * Escape events a layer already handled. If closing the top layer updated
 * the stack synchronously, the layer below would otherwise see itself on
 * top during the same key press and close too.
 */
const handledEvents = new WeakSet<Event>();

/**
 * useEscapeLayer hook
 *
 * Registers an open layer while `active` is true. On Escape, only the
 * topmost layer runs its handler; a topmost layer with `closeOnEscape`
 * false still keeps Escape from the layers below it.
 *
 * @param active - Whether the layer is open (entering or visible)
 * @param closeOnEscape - Whether Escape should close this layer
 * @param onEscape - Called when Escape closes this layer
 *
 * @example
 * ```tsx
 * // In a custom adapter's DrawerComponent
 * const isOpen = status === 'entering' || status === 'visible';
 * const panelRef = useRef<HTMLDivElement>(null);
 * useFocusTrap(panelRef, { enabled: isOpen, initialFocus, returnFocus });
 * useEscapeLayer(isOpen, closeOnEscape, onRequestClose);
 * ```
 */
export function useEscapeLayer(
  active: boolean,
  closeOnEscape: boolean,
  onEscape: () => void
): void {
  // Latest values in refs, so a new handler identity on every render does
  // not re-register the layer (which would move it to the top of the stack)
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;
  const closeOnEscapeRef = useRef(closeOnEscape);
  closeOnEscapeRef.current = closeOnEscape;

  useEffect(() => {
    if (!active || typeof document === 'undefined') {
      return undefined;
    }

    const token = {};
    openLayers.push(token);

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (
        event.key !== 'Escape' ||
        handledEvents.has(event) ||
        openLayers[openLayers.length - 1] !== token
      ) {
        return;
      }
      handledEvents.add(event);
      if (closeOnEscapeRef.current) {
        event.preventDefault();
        onEscapeRef.current();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      const index = openLayers.indexOf(token);
      if (index !== -1) {
        openLayers.splice(index, 1);
      }
    };
  }, [active]);
}
