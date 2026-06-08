import { useState, useCallback, useEffect } from 'react';

export const useDocZoom = (viewerRef) => {
  const [scale, setScale] = useState(1.0);

  const zoomIn = useCallback(() => {
    setScale((prev) => Math.min(+(prev + 0.05).toFixed(2), 3.0));
  }, []);

  const zoomOut = useCallback(() => {
    setScale((prev) => Math.max(+(prev - 0.05).toFixed(2), 0.2));
  }, []);

  const handleWheel = useCallback(
    (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();

      const viewer = viewerRef.current;
      if (!viewer) return;

      const rect = viewer.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      const delta = Math.sign(e.deltaY) * 0.05;

      setScale((prev) => {
        const newScale = Math.min(
          Math.max(+(prev - delta).toFixed(2), 0.2),
          3.0,
        );
        const ratio = newScale / prev;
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

  return { scale, setScale, zoomIn, zoomOut };
};
