import React, { useRef, useState } from 'react';
import styled, { keyframes, css } from 'styled-components';
import { STATUS_LABEL, STATUS_COLOR } from '../../constants/docStatus';

function DocumentCard({ doc, onClick, subText, isLoading }) {
  const nameRef = useRef(null);
  const [showTooltip, setShowTooltip] = useState(false);

  // 이걸 맨 위로
  if (isLoading || !doc) {
    return (
      <Card>
        <SkeletonThumbnail />
        <Info>
          <SkeletonLine width="80%" />
          <SkeletonLine width="50%" />
        </Info>
      </Card>
    );
  }

  const thumbnailUrl = doc.thumbnail
    ? `${import.meta.env.VITE_MINIO_URL ?? 'http://localhost:9000'}/documents/${doc.thumbnail}`
    : null;
  const title = doc.title;

  const handleMouseEnter = () => {
    const el = nameRef.current;
    if (el && el.scrollWidth > el.clientWidth) setShowTooltip(true);
  };

  return (
    <Card onClick={onClick}>
      <Thumbnail>
        {thumbnailUrl ? (
          <img src={thumbnailUrl} alt={title} />
        ) : (
          <Placeholder />
        )}

        {doc.status && (
          <StatusBadge $color={STATUS_COLOR[doc.status]}>
            {STATUS_LABEL[doc.status]}
          </StatusBadge>
        )}
      </Thumbnail>
      <Info>
        <TitleWrapper>
          <Name
            ref={nameRef}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={() => setShowTooltip(false)}
          >
            {title}
          </Name>
          {showTooltip && <Tooltip>{title}</Tooltip>}
        </TitleWrapper>
        {subText && <Sub>{subText}</Sub>}
      </Info>
    </Card>
  );
}

export default DocumentCard;

const shimmer = keyframes`
  0%   { background-position: -40rem 0; }
  100% { background-position: 40rem 0; }
`;

const skeletonBase = css`
  background: linear-gradient(
    90deg,
    rgba(117, 132, 156, 0.12) 25%,
    rgba(117, 132, 156, 0.25) 50%,
    rgba(117, 132, 156, 0.12) 75%
  );
  background-size: 80rem 100%;
  animation: ${shimmer} 1.4s infinite linear;
  border-radius: 0.4rem;
`;

const SkeletonThumbnail = styled.div`
  ${skeletonBase}
  width: 100%;
  aspect-ratio: 3/4;
`;

const SkeletonLine = styled.div`
  ${skeletonBase}
  width: ${({ width }) => width ?? '100%'};
  height: 1.4rem;
  margin-left: auto;
`;

const Card = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  cursor: pointer;
  min-width: 0;
  &:hover > div:first-child {
    transform: translateY(-4px);
  }
`;

const Thumbnail = styled.div`
  width: 100%;
  box-shadow: 4px 4px 4px 0 rgba(0, 0, 0, 0.5);
  overflow: hidden;
  transition: transform 0.2s;
  position: relative;
  img {
    width: 100%;
    display: block;
  }
`;

const StatusBadge = styled.span`
  position: absolute;
  bottom: 0.6rem;
  right: 0.6rem;
  font-size: 1rem;
  font-weight: 300;
  color: ${(p) => p.$color};
  background: #fafaf8;
  border: 1px solid ${(p) => p.$color};
  border-radius: 0.5rem;
  padding: 0.4rem 0.6rem;
`;

const Placeholder = styled.div`
  width: 100%;
  aspect-ratio: 3/4;
  background: rgba(117, 132, 156, 0.1);
`;

const Info = styled.div`
  display: flex;
  flex-direction: column;
  text-align: right;
  gap: 0.4rem;
  font-weight: 300;
  min-width: 0;
`;

const TitleWrapper = styled.div`
  position: relative;
  min-width: 0;
`;

const Name = styled.span`
  display: block;
  font-size: 1.6rem;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: right;
`;

const Sub = styled.span`
  font-size: 1.2rem;
  color: #94a3b8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: right;
`;

const Tooltip = styled.span`
  position: absolute;
  bottom: calc(100% + 0.5rem);
  right: 0;
  background: rgba(15, 23, 42, 0.85);
  color: #fafaf8;
  font-size: 1.2rem;
  font-weight: 300;
  padding: 0.5rem 0.8rem;
  border-radius: 0.4rem;
  white-space: nowrap;
  z-index: 100;
  pointer-events: none;
`;
