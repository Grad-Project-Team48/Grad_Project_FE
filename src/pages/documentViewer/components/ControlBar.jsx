import React from 'react';
import styled from 'styled-components';
import IconMagnifier from '../../../assets/icon_magnifier.svg';
import IconMinimizer from '../../../assets/icon_minimizer.svg';
import IconModeRead from '../../../assets/icon_mode_read.svg';
import IconModeEdit from '../../../assets/icon_mode_edit.svg';
import IconDrag from '../../../assets/icon_drag.svg';
import IconClick from '../../../assets/icon_click.svg';
import IconMasking from '../../../assets/icon_masking.svg';

function ControlBar({
  scale,
  onZoomIn,
  onZoomOut,
  currentPage,
  totalPages,
  isReviewMode,
  onModeChange,
  activeTool,
  onToolChange,
  maskingType,
  onMaskingChange,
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

      {/* 검수 모드일 때만 표시 */}
      {isReviewMode && (
        <>
          <Divider />
          <ToolSection>
            <ToolBtn
              $active={activeTool === 'select'}
              onClick={() => onToolChange('select')}
              title="선택 도구"
            >
              <img src={IconClick} alt="선택" />
            </ToolBtn>
            <ToolBtn
              $active={activeTool === 'draw'}
              onClick={() => onToolChange('draw')}
              title="영역 추가"
            >
              <img src={IconDrag} alt="영역 추가" />
            </ToolBtn>
            <ToolDivider />
            <MaskingSelect
              value={maskingType}
              onChange={(e) => onMaskingChange(e.target.value)}
              title="마스킹 타입"
            >
              <option value="black">블랙박스</option>
              <option value="blur">흐림</option>
              <option value="pixel">모자이크</option>
            </MaskingSelect>
          </ToolSection>
        </>
      )}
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
  padding: 0.3rem;
  gap: 0.3rem;
`;

const ModeBtn = styled.button`
  padding: 0.4rem;
  border: none;
  border-radius: 0.4rem;
  cursor: pointer;
  transition: all 0.2s;
  background: ${(props) => (props.$active ? 'rgba(117, 132, 156, 0.6)' : 'transparent')};
  display: flex;
  align-items: center;
  justify-content: center;
  img {
    width: 1.8rem;
  }
`;

const ToolSection = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  overflow: hidden;
  animation: slideIn 0.3s ease;

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateX(-1rem);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
`;

const ToolBtn = styled.button`
  background: ${(props) =>
    props.$active ? 'rgba(26, 97, 196, 0.15)' : 'none'};
  border: 1px solid ${(props) => (props.$active ? '#1a61c4' : 'transparent')};
  border-radius: 0.4rem;
  cursor: pointer;
  padding: 0.4rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  img {
    width: 1.8rem;
  }
  &:hover {
    background: rgba(26, 97, 196, 0.1);
  }
`;

const MaskingSelect = styled.select`
  border: 1px solid rgba(15, 23, 42, 0.2);
  border-radius: 0.4rem;
  padding: 0.4rem 0.8rem;
  font-size: 1.2rem;
  font-family: 'GMarket Sans';
  font-weight: 300;
  color: #0f172a;
  background: white;
  cursor: pointer;
  outline: none;
  &:focus {
    border-color: #1a61c4;
  }
`;
