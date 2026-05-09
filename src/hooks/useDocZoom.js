import { useState, useCallback, useEffect } from 'react';

export const useDocZoom = (viewerRef) => {
  const [scale, setScale] = useState(1.0);
  const [transformOrigin] = useState({ x: 0, y: 0 });
  
  const zoomIn = useCallback(() => {
    setScale((prev) => Math.min(prev + 0.1, 3.0));
  }, []);

  const zoomOut = useCallback(() => {
    setScale((prev) => Math.max(prev - 0.1, 0.5));
  }, []);

  const handleWheel = useCallback(
    (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();

      const viewer = viewerRef.current;
      if (!viewer) return;

      const rect = viewer.getBoundingClientRect();

      // 마우스의 뷰어 내 상대 위치
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const delta = Math.sign(e.deltaY) * 0.1;

      setScale((prev) => {
        const newScale = Math.min(Math.max(prev - delta, 0.5), 3.0);
        const ratio = newScale / prev;

        // 스크롤 위치를 마우스 기준으로 보정
        requestAnimationFrame(() => {
          if (!viewer) return;
          viewer.scrollLeft = (viewer.scrollLeft + mouseX) * ratio - mouseX;
          viewer.scrollTop = (viewer.scrollTop + mouseY) * ratio - mouseY;
        });

        return newScale;
      });
    },
    [viewerRef],
  );

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    viewer.addEventListener('wheel', handleWheel, { passive: false });
    return () => viewer.removeEventListener('wheel', handleWheel);
  }, [handleWheel, viewerRef]);

  return { scale, transformOrigin, zoomIn, zoomOut };
};
