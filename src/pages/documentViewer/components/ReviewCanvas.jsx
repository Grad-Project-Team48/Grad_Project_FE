import React, { useState, useRef } from 'react';
import styled from 'styled-components';
import { updatePiiRegion } from '../../../api/documents';
import {
  PII_TYPES,
  getPiiLabel,
  getConfidenceColor,
} from '../../../constants/piiTypes';

const getImageUrl = (imageKey) => {
  if (!imageKey) return '';
  return `http://localhost:9000/documents/${imageKey}`;
};

function ReviewCanvas({
  currentPageObj,
  piiRegions,
  aspectRatio,
  onDeleteRegion,
  onAddRegion,
  activeTool,
  maskingType,
  cursors, // 다른 사람 커서
  onCursorMove, // 커서 이동 전송
  isLocked, // 현재 페이지 락 여부
  lockedBy, // 락을 건 사람
}) {
  const canvasRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState(null);
  const [dragCurrent, setDragCurrent] = useState(null);
  const [typePopup, setTypePopup] = useState(null); // { x, y, normBox }
  const [selectedRegion, setSelectedRegion] = useState(null);

  const mainImageUrl = getImageUrl(currentPageObj?.image_key);

  const getNormCoords = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    };
  };

  const handleMouseDown = (e) => {
    if (activeTool !== 'draw') return;
    if (typePopup) return; // 팝업 열려있으면 무시
    e.preventDefault();
    const coords = getNormCoords(e);
    setDragStart(coords);
    setDragCurrent(coords);
    setIsDragging(true);
    setSelectedRegion(null);
  };
  const handleMouseMove = (e) => {
    if (!isDragging || activeTool !== 'draw') return;
    e.preventDefault();
    setDragCurrent(getNormCoords(e));

    // 커서 위치 전달
    const coords = getNormCoords(e);
    onCursorMove?.(coords.x, coords.y);
  };

  const handleMouseUp = (e) => {
    if (!isDragging || activeTool !== 'draw') return;
    setIsDragging(false);

    const end = getNormCoords(e);
    const x = Math.min(dragStart.x, end.x);
    const y = Math.min(dragStart.y, end.y);
    const w = Math.abs(end.x - dragStart.x);
    const h = Math.abs(end.y - dragStart.y);

    // 너무 작은 영역 무시
    if (w < 0.01 || h < 0.01) {
      setDragStart(null);
      setDragCurrent(null);
      return;
    }

    const rect = canvasRef.current.getBoundingClientRect();
    setTypePopup({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      normBox: { x, y, width: w, height: h },
    });

    setDragStart(null);
    setDragCurrent(null);
  };

  const handleSelectType = async (piiType) => {
    if (!typePopup) return;
    const { normBox } = typePopup;
    setTypePopup(null);

    await onAddRegion({
      page_id: currentPageObj.id,
      pii_type: piiType,
      masking_type: maskingType,
      x: normBox.x,
      y: normBox.y,
      width: normBox.width,
      height: normBox.height,
    });
  };

  const handleRegionClick = (e, region) => {
    if (activeTool !== 'select') return;
    e.stopPropagation();
    setSelectedRegion(region.id === selectedRegion ? null : region.id);
  };

  // 드래그 중 미리보기 박스 계산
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
      ref={canvasRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      {mainImageUrl && (
        <img src={mainImageUrl} alt="document-page" style={{ width: '100%' }} />
      )}

      <DetectionOverlay>
        {/* 기존 PII 영역 */}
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
              onClick={(e) => handleRegionClick(e, region)}
            >
              <span className="pii-label">{getPiiLabel(region.pii_type)}</span>
              {selectedRegion === region.id && (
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

        {/* 드래그 미리보기 */}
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
      {/* PII 타입 선택 팝업 */}
      {typePopup && (
        <TypePopup
          style={{
            left: `${typePopup.x}px`,
            top: `${typePopup.y}px`,
          }}
        >
          <TypePopupTitle>개인정보 유형 선택</TypePopupTitle>
          <TypeGrid>
            {PII_TYPES.map((type) => (
              <TypeBtn
                key={type.value}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectType(type.value);
                }}
              >
                {type.label}
              </TypeBtn>
            ))}
          </TypeGrid>
          <TypeCancelBtn onClick={() => setTypePopup(null)}>취소</TypeCancelBtn>
        </TypePopup>
      )}

      {/* 다른 사람 커서 오버레이 */}
      <CursorOverlay>
        {Object.entries(cursors ?? {}).map(([userId, cursor]) => (
          <OtherCursor
            key={userId}
            style={{
              left: `${cursor.x * 100}%`,
              top: `${cursor.y * 100}%`,
            }}
          >
            <CursorDot />
            <CursorLabel>{cursor.userName}</CursorLabel>
          </OtherCursor>
        ))}
      </CursorOverlay>

      {/* 락(lock) 오버레이 */}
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
  background-color: #fff;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: ${(props) => (props.$tool === 'draw' ? 'crosshair' : 'default')};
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
  border: 1px solid ${(props) => getConfidenceColor(props.$grade)};
  .pii-label {
    background: ${(props) => getConfidenceColor(props.$grade)};
  }
  background: ${(props) =>
    props.$selected ? 'rgba(239, 68, 68, 0.1)' : 'none'};
  pointer-events: auto;
  transition: background 0.2s;
  cursor: ${(props) => (props.$tool === 'select' ? 'pointer' : 'crosshair')};

  &:hover {
    background: ${(props) => getConfidenceColor(props.$grade)}26;
    .pii-label {
      display: block;
    }
  }

  .pii-label {
    display: none;
    position: absolute;
    top: -1.3rem;
    left: -1px;
    background: rgba(47, 61, 85, 0.6);
    color: rgba(255, 255, 255, 0.8);
    font-size: 1rem;
    font-weight: 500;
    padding: 0.1rem 0.3rem;
    border-radius: 2px 2px 0 0;
    white-space: nowrap;
    pointer-events: none;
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
  border: 2px dashed #1a61c4;
  background: rgba(26, 97, 196, 0.1);
  pointer-events: none;
`;

const TypePopup = styled.div`
  position: absolute;
  background: #fafaf8;
  border-radius: 0.5rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  padding: 1.2rem;
  z-index: 200;
  pointer-events: auto;
  min-width: 22rem;
`;

const TypePopupTitle = styled.p`
  font-size: 1.3rem;
  font-weight: 300;
  color: #0f172a;
  margin-bottom: 1rem;
  text-align: center;
`;

const TypeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  margin-bottom: 0.8rem;
`;

const TypeBtn = styled.button`
  background: #f1f5f9;
  border: 1px solid transparent;
  border-radius: 0.5rem;
  padding: 0.8rem 0.4rem;
  font-size: 1.1rem;
  font-family: 'GMarket Sans';
  font-weight: 300;
  cursor: pointer;
  color: #0f172a;
  transition: all 0.2s;
  &:hover {
    background: rgba(26, 97, 196, 0.1);
    color: #1a61c4;
  }
`;

const TypeCancelBtn = styled.button`
  width: 100%;
  background: none;
  border: none;
  font-size: 1.2rem;
  font-family: 'GMarket Sans';
  font-weight: 300;
  color: #94a3b8;
  cursor: pointer;
  padding: 0.4rem;
  &:hover {
    color: #0f172a;
  }
`;

// 실시간 협업 관련 스타일 추가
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
