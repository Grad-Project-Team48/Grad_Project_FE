import { useEffect } from 'react';

export const useDocShortcuts = ({
  onZoomIn,
  onZoomOut,
  onPrevPage,
  onNextPage,
  onSpaceDown,
  onSpaceUp,
}) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === '=' || e.key === '+') {
          e.preventDefault();
          onZoomIn();
        }
        if (e.key === '-') {
          e.preventDefault();
          onZoomOut();
        }
      }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') onNextPage();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') onPrevPage();
      if (e.code === 'Space' && !e.repeat) {
        if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
          e.preventDefault();
          e.stopPropagation();
          onSpaceDown();
        }
      }
    };
    const handleKeyUp = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        onSpaceUp();
      }
    };

    // passive: false 명시
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp, { passive: false });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [onZoomIn, onZoomOut, onPrevPage, onNextPage, onSpaceDown, onSpaceUp]);
};
