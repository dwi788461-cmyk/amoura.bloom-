import { useEffect } from 'react';

/**
 * Catatan aksesibilitas:
 * Pembatasan gesture zoom, ctrl+wheel zoom, shortcut zoom keyboard, dan
 * double-tap zoom ini diterapkan secara khusus untuk mode aplikasi internal /
 * dashboard (amoura.bloomé) agar tampilan terasa stabil seperti aplikasi native
 * di HP (termasuk iOS/Android WebView) maupun Windows.
 */
export function useViewportZoomLock(): void {
  useEffect(() => {
    let lastTouchEnd = 0;

    const handleGesture = (event: Event) => {
      event.preventDefault();
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (event.touches.length > 1) {
        event.preventDefault();
      }
    };

    const handleTouchEnd = (event: TouchEvent) => {
      const now = Date.now();
      const target = event.target as HTMLElement | null;
      const isInteractive = Boolean(
        target?.closest('input, textarea, select, [contenteditable="true"]')
      );
      if (!isInteractive && now - lastTouchEnd <= 300) {
        event.preventDefault();
      }
      lastTouchEnd = now;
    };

    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey)) return;
      const key = event.key;
      if (key === '+' || key === '-' || key === '=' || key === '0') {
        const target = event.target as HTMLElement | null;
        const isTyping = Boolean(
          target?.closest('input, textarea, select, [contenteditable="true"]')
        );
        if (!isTyping) {
          event.preventDefault();
        }
      }
    };

    document.addEventListener('gesturestart', handleGesture, { passive: false });
    document.addEventListener('gesturechange', handleGesture, { passive: false });
    document.addEventListener('gestureend', handleGesture, { passive: false });
    document.addEventListener('touchmove', handleTouchMove, { passive: false });
    document.addEventListener('touchend', handleTouchEnd, { passive: false });
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKeyDown, { passive: false });

    return () => {
      document.removeEventListener('gesturestart', handleGesture);
      document.removeEventListener('gesturechange', handleGesture);
      document.removeEventListener('gestureend', handleGesture);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
}
