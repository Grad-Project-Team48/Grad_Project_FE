import React from 'react';
import styled from 'styled-components';
import IconMagnifier from '../../../assets/icon_magnifier.svg';
import IconMinimizer from '../../../assets/icon_minimizer.svg';
import IconModeRead from '../../../assets/icon_mode_read.svg';
import IconModeEdit from '../../../assets/icon_mode_edit.svg';

function ControlBar({
  scale,
  onZoomIn,
  onZoomOut,
  currentPage,
  totalPages,
  isReviewMode,
  onModeChange,
}) {
  return (
    <Bar $isReviewMode={isReviewMode}>
      <ZoomSection>
        <IconBtn onClick={onZoomOut}>
          <img src={IconMinimizer} alt="축소" />
        </IconBtn>
        <ZoomText>{Math.round(scale * 100)}%</ZoomText>
        <IconBtn onClick={onZoomIn}>
          <img src={IconMagnifier} alt="확대" />
        </IconBtn>
      </ZoomSection>
      <Divider />
      <PageIndicator>
        {currentPage} / {totalPages}
      </PageIndicator>
      <Divider />
      <ModeSwitch>
        <ModeBtn
          $active={!isReviewMode}
          onClick={() => onModeChange(false)}
          title="읽기 모드"
        >
          <img src={IconModeRead} alt="읽기" />
        </ModeBtn>
        <ModeBtn
          $active={isReviewMode}
          onClick={() => onModeChange(true)}
          title="검수 모드"
        >
          <img src={IconModeEdit} alt="검수" />
        </ModeBtn>
      </ModeSwitch>
    </Bar>
  );
}

export default ControlBar;

const Bar = styled.div`
  position: fixed;
  bottom: 3rem;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 0.8rem 2rem;
  background: white;
  border-radius: 0.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 100;
  transition: all 0.3s ease;
  white-space: nowrap;
`;

const ZoomSection = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const ZoomText = styled.span`
  font-size: 1.2rem;
  min-width: 4rem;
  text-align: center;
`;

const Divider = styled.div`
  width: 1px;
  height: 2rem;
  background: rgba(15, 23, 42, 0.2);
`;

const ToolDivider = styled(Divider)`
  height: 1.5rem;
`;

const PageIndicator = styled.div`
  font-size: 1.2rem;
`;

const IconBtn = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  img {
    width: 1.5rem;
  }
`;

const ModeSwitch = styled.div`
  display: flex;
  background: #f1f5f9;
  border-radius: 0.5rem;
  /* padding: 0.3rem; */
  gap: 0.3rem;
`;

const ModeBtn = styled.button`
  padding: 0.4rem;
  border: none;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
  background: ${(props) =>
    props.$active ? 'rgba(117, 132, 156, 0.6)' : 'transparent'};
  display: flex;
  align-items: center;
  justify-content: center;
  img {
    width: 2rem;
  }
`;
