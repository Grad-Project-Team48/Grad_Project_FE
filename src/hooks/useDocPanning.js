import { useState, useCallback } from 'react';

export const useDocPanning = (viewerRef, isSpacePressed) => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({
    x: 0,
    y: 0,
    scrollLeft: 0,
    scrollTop: 0,
  });

  const onMouseDown = useCallback(
    (e) => {
      if (!isSpacePressed || !viewerRef.current) return;
      e.preventDefault();
      
      setIsDragging(true);
      setDragStart({
        x: e.pageX - viewerRef.current.offsetLeft,
        y: e.pageY - viewerRef.current.offsetTop,
        scrollLeft: viewerRef.current.scrollLeft,
        scrollTop: viewerRef.current.scrollTop,
      });
    },
    [isSpacePressed, viewerRef],
  );

  const onMouseMove = useCallback(
    (e) => {
      if (!isDragging || !isSpacePressed || !viewerRef.current) return;

      e.preventDefault();
      const x = e.pageX - viewerRef.current.offsetLeft;
      const y = e.pageY - viewerRef.current.offsetTop;

      // 드래그 속도 조절 (1.5배)
      const walkX = (x - dragStart.x) * 1.5;
      const walkY = (y - dragStart.y) * 1.5;

      viewerRef.current.scrollLeft = dragStart.scrollLeft - walkX;
      viewerRef.current.scrollTop = dragStart.scrollTop - walkY;
    },
    [isDragging, isSpacePressed, dragStart, viewerRef],
  );

  const onMouseUpOrLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  return {
    onMouseDown,
    onMouseMove,
    onMouseUp: onMouseUpOrLeave,
    onMouseLeave: onMouseUpOrLeave,
  };
};
