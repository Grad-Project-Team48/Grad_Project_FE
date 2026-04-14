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
      // 확대, 축소 키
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

      // 페이지 이동
      if (e.key ==='ArrowRight' || e.key ==='ArrowDown') onNextPage();
      if (e.key ==='ArrowLeft' || e.key ==='ArrowUp') onPrevPage();

      // 드래그 활성화
      if (e.code === 'Space' && !e.repeat) {
        if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
            e.preventDefault();
            onSpaceDown();
        }
      }
    };
    const handleKeyUp = (e) => {
        if (e.code === 'Space') {
            onSpaceUp();
        }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
    }
  }, [onZoomIn, onZoomOut, onPrevPage, onNextPage, onSpaceDown, onSpaceUp]);
};
