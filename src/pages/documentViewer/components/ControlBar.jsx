import React from 'react';
import styled from 'styled-components';
import IconMagnifier from '../../../assets/icon_magnifier.svg';
import IconMinimizer from '../../../assets/icon_minimizer.svg';
import IconModeRead from '../../../assets/icon_mode_read.svg';
import IconModeEdit from '../../../assets/icon_mode_edit.svg';
import ToggleBtn from '../../../assets/btn_toggle.svg';

function ControlBar({
  scale,
  onZoomIn,
  onZoomOut,
  currentPage,
  totalPages,
  isReviewMode,
  onModeChange,
  onPrevPage,
  onNextPage,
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
      <PageSection>
        <PageBtn onClick={onPrevPage} disabled={currentPage <= 1} $dir="left">
          <img src={ToggleBtn} alt="이전페이지" />
        </PageBtn>
        <PageIndicator>
          {currentPage} / {totalPages}
        </PageIndicator>
        <PageBtn onClick={onNextPage} disabled={currentPage >= totalPages} $dir="right">
          <img src={ToggleBtn} alt="다음" />
        </PageBtn>
      </PageSection>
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
  padding: 0.4rem 2rem;
  background: #fafaf8;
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

const PageSection = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
`;

const PageBtn = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 0 0.4rem;
  transition: all 0.2s;
  img {
    width: 1.2rem;
    transform: ${(props) => props.$dir === 'left' ? 'rotate(90deg)' : 'rotate(-90deg)'};
    transition: all 0.2s;
  }
  &:hover:not(:disabled) img {
    filter: brightness(0) saturate(100%) invert(31%) sepia(98%) saturate(1234%) hue-rotate(199deg) brightness(97%) contrast(96%);
  }
  &:disabled img {
    opacity: 0.3;
    cursor: not-allowed;
  }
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
  padding: 0.2rem 0.5rem;
  gap: 0.3rem;

  box-shadow: 2px 2px 10px rgba(0, 0, 0, 0.25);
`;

const ModeBtn = styled.button`
  padding: 0.2rem 0.5rem;
  border: none;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
  background: ${(props) =>
    props.$active ? 'rgba(117, 132, 156, 0.6)' : 'transparent'};
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: ${(props) =>
    props.$active ? '2px 2px 10px rgba(0, 0, 0, 0.25)' : 'none'};
  img {
    width: 2rem;
  }
`;
