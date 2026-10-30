import React, { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { getConfidenceColor } from '../../../constants/piiTypes';
import { useDialog } from '../../../context/DialogContext';

const getImageUrl = (imageKey) =>
  imageKey
    ? `${import.meta.env.VITE_MINIO_URL ?? 'http://localhost:9000'}/documents/${imageKey}`
    : '';

function ReviewCanvas({
  currentPageObj,
  piiRegions,
  aspectRatio,
  onDeleteRegion,
  onAddRegion,
  activeTool,
  maskingType,
  cursors,
  onCursorMove,
  isLocked,
  lockedBy,
}) {
  const { showAlert, showConfirm } = useDialog();
  const canvasRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState(null);
  const [dragCurrent, setDragCurrent] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);

  const mainImageUrl = getImageUrl(currentPageObj?.image_key);

  const getNormCoords = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    };
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsDragging(false);
        setDragStart(null);
        setDragCurrent(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleMouseDown = (e) => {
    if (isLocked || activeTool !== 'draw') return;
    e.preventDefault();
    const coords = getNormCoords(e);
    setDragStart(coords);
    setDragCurrent(coords);
    setIsDragging(true);
    setSelectedRegion(null);
  };

  const handleMouseMove = (e) => {
    if (isLocked || !isDragging || activeTool !== 'draw') return;
    e.preventDefault();
    const coords = getNormCoords(e);
    setDragCurrent(coords);
    onCursorMove?.(coords.x, coords.y);
  };

  const handleMouseUp = async (e) => {
    if (isLocked || !isDragging || activeTool !== 'draw') return;
    setIsDragging(false);

    const end = getNormCoords(e);
    const x = Math.min(dragStart.x, end.x);
    const y = Math.min(dragStart.y, end.y);
    const w = Math.abs(end.x - dragStart.x);
    const h = Math.abs(end.y - dragStart.y);

    if (w < 0.01 || h < 0.01) {
      setDragStart(null);
      setDragCurrent(null);
      return;
    }

    const ok = await showConfirm('영역을 추가하시겠습니까?');

    setDragStart(null);
    setDragCurrent(null);

    if (!ok) return;

    onAddRegion({
      page_id: currentPageObj.id,
      pii_type: 'other',
      masking_type: maskingType,
      x,
      y,
      width: w,
      height: h,
    });
  };

  const handleRegionClick = (e, region) => {
    if (isLocked || activeTool !== 'select') return;
    e.stopPropagation();
    setSelectedRegion(region.id === selectedRegion ? null : region.id);
  };

  const previewBox =
    isDragging && dragStart && dragCurrent
      ? {
          x: Math.min(dragStart.x, dragCurrent.x) * 100,
          y: Math.min(dragStart.y, dragCurrent.y) * 100,
          w: Math.abs(dragCurrent.x - dragStart.x) * 100,
          h: Math.abs(dragCurrent.y - dragStart.y) * 100,
        }
      : null;

  return (
    <Canvas
      $ratio={aspectRatio}
      $tool={activeTool}
      $isLocked={isLocked}
      ref={canvasRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      {mainImageUrl && (
        <img src={mainImageUrl} alt="document-page" style={{ width: '100%' }} />
      )}

      <DetectionOverlay>
        {currentPageObj &&
          piiRegions.map((region) => (
            <PiiBox
              key={region.id}
              $x={region.x * 100}
              $y={region.y * 100}
              $w={region.width * 100}
              $h={region.height * 100}
              $grade={region.confidence_grade}
              $selected={selectedRegion === region.id}
              $tool={activeTool}
              $isLocked={isLocked}
              onClick={(e) => handleRegionClick(e, region)}
            >
              {selectedRegion === region.id && !isLocked && (
                <RegionToolbar>
                  <RegionToolBtn
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteRegion(region.id);
                      setSelectedRegion(null);
                    }}
                  >
                    삭제
                  </RegionToolBtn>
                </RegionToolbar>
              )}
            </PiiBox>
          ))}

        {previewBox && (
          <PreviewBox
            style={{
              left: `${previewBox.x}%`,
              top: `${previewBox.y}%`,
              width: `${previewBox.w}%`,
              height: `${previewBox.h}%`,
            }}
          />
        )}
      </DetectionOverlay>

      <CursorOverlay>
        {Object.entries(cursors ?? {}).map(([userId, cursor]) => (
          <OtherCursor
            key={userId}
            style={{ left: `${cursor.x * 100}%`, top: `${cursor.y * 100}%` }}
          >
            <CursorDot />
            <CursorLabel>{cursor.userName}</CursorLabel>
          </OtherCursor>
        ))}
      </CursorOverlay>

      {isLocked && (
        <LockOverlay>
          <LockMsg>🔒 {lockedBy}님이 검수 중입니다</LockMsg>
        </LockOverlay>
      )}
    </Canvas>
  );
}

export default ReviewCanvas;

const Canvas = styled.div`
  position: relative;
  width: 70rem;
  aspect-ratio: 1 / ${(props) => props.$ratio};
  background-color: #fafaf8;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: ${(props) =>
    props.$isLocked
      ? 'not-allowed'
      : props.$tool === 'draw'
        ? 'crosshair'
        : 'default'};
  user-select: none;
  img {
    pointer-events: none;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
`;

const DetectionOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
`;

const PiiBox = styled.div.attrs((props) => ({
  style: {
    left: `${props.$x}%`,
    top: `${props.$y}%`,
    width: `${props.$w}%`,
    height: `${props.$h}%`,
  },
}))`
  position: absolute;
  border: 2.5px solid ${(props) => getConfidenceColor(props.$grade)};
  background: ${(props) =>
    props.$selected ? 'rgba(239, 68, 68, 0.1)' : 'none'};
  pointer-events: ${(props) => (props.$isLocked ? 'none' : 'auto')};
  transition: background 0.2s;
  cursor: ${(props) =>
    props.$isLocked
      ? 'not-allowed'
      : props.$tool === 'select'
        ? 'pointer'
        : 'crosshair'};
  &:hover {
    background: ${(props) => getConfidenceColor(props.$grade)}26;
  }
`;

const RegionToolbar = styled.div`
  position: absolute;
  top: -1.7rem;
  right: -1px;
  display: flex;
  gap: 0.3rem;
  pointer-events: auto;
`;

const RegionToolBtn = styled.button`
  background: #ef4444;
  color: #fafaf8;
  border: none;
  border-radius: 0.3rem;
  padding: 0.2rem 0.6rem;
  font-size: 1rem;
  font-family: 'GMarket Sans';
  cursor: pointer;
  &:hover {
    background: #dc2626;
  }
`;

const PreviewBox = styled.div`
  position: absolute;
  border: 2.5px dashed #1a61c4;
  background: rgba(26, 97, 196, 0.1);
  pointer-events: none;
`;

const CursorOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 50;
`;

const OtherCursor = styled.div`
  position: absolute;
  transform: translate(-50%, -50%);
  pointer-events: none;
`;

const CursorDot = styled.div`
  width: 1rem;
  height: 1rem;
  border-radius: 50%;
  background: #ef4444;
`;

const CursorLabel = styled.span`
  position: absolute;
  top: 1.2rem;
  left: 0.5rem;
  background: #ef4444;
  color: white;
  font-size: 1rem;
  padding: 0.2rem 0.5rem;
  border-radius: 0.3rem;
  white-space: nowrap;
`;

const LockOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(15, 23, 42, 0.15);
  background-image: repeating-linear-gradient(
    45deg,
    rgba(15, 23, 42, 0.08) 0px,
    rgba(15, 23, 42, 0.08) 1px,
    transparent 1px,
    transparent 12px
  );
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  pointer-events: all;
`;

const LockMsg = styled.div`
  background: #fafaf8;
  padding: 1.3rem 3rem;
  border-radius: 0.5rem;
  font-size: 2rem;
  font-weight: 300;
  color: #0f172a;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.5);
`;
