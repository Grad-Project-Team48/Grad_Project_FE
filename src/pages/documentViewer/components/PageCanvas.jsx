// 기본 읽기 모드
import React from 'react';
import styled from 'styled-components';
import { getPiiLabel, getConfidenceColor } from '../../../constants/piiTypes';

const getImageUrl = (imageKey) => {
  if (!imageKey) return '';
  return `${import.meta.env.VITE_MINIO_URL ?? 'http://localhost:9000'}/documents/${imageKey}`;
};

function PageCanvas({ currentPageObj, piiRegions, aspectRatio }) {
  const mainImageUrl = getImageUrl(currentPageObj?.image_key);

  return (
    <Canvas $ratio={aspectRatio}>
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
            />
          ))}
      </DetectionOverlay>
    </Canvas>
  );
}

export default PageCanvas;

const Canvas = styled.div`
  position: relative;
  width: 70rem;
  aspect-ratio: 1 / ${(props) => props.$ratio};
  background-color: #fafaf8;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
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
  background: none;
  pointer-events: auto;
  transition: background 0.2s;

  &:hover {
    background: ${(props) => getConfidenceColor(props.$grade)}26;
  }
`;
