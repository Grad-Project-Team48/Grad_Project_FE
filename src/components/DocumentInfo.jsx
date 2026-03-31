import React from 'react';
import styled from 'styled-components';
import CloseIcon from '../assets/icon_close.svg';
import Button from './Button';

function DocumentInfo({ isOpen, onClose, docInfo, onOpenDoc, onDownload }) {
  if (!isOpen) return null;

  return (
    <ModalOverlay onClick={onClose}>
      <ModalContainer onClick={(e) => e.stopPropagation()}>
        <CloseButton onClick={onClose}>
          <img src={CloseIcon} alt="닫기" />
        </CloseButton>

        <ModalContent>
          <div className="modal-top">
            <DocThumbnail />
            <div className="info-text">
              <div className="title-row">
                <h3>{docInfo.name || '문서이름'}</h3>
                <span className="status-dot">검수중</span>
              </div>
              <p>팀: {docInfo.team || '팀 01'}</p>
              <p>공유자: {docInfo.owner || '관리자'}</p>
              <p>생성일: {docInfo.date || '2026.00.00'}</p>
              <p>수정일: {docInfo.updateDate || '2026.00.00'}</p>

              <ButtonGroup>
                <ActionButton $primary onClick={onOpenDoc}>
                  문서 열기
                </ActionButton>
                <ActionButton onClick={onDownload}>다운로드</ActionButton>
              </ButtonGroup>
            </div>
          </div>
          <Divider />
          <ProgressSection>
            <ProgressLabel>
              ● 검수 진행률: {docInfo.progress || 0}%
            </ProgressLabel>
            <ProgressBarContainer>
              <ProgressBar $width={docInfo.progress || 0} />
            </ProgressBarContainer>
          </ProgressSection>
        </ModalContent>
      </ModalContainer>
    </ModalOverlay>
  );
}

export default DocumentInfo;

// --- 스타일 정의 ---

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: #0f172ab2;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
`;

const ModalContainer = styled.div`
  background-color: #fff;
  width: 52rem;
  padding: 4rem;
  position: relative;
`;

const CloseButton = styled.button`
  position: absolute;
  top: 2.5rem;
  right: 2.5rem;
  background: none;
  border: none;
  cursor: pointer;
  img {
    width: 3rem;
    opacity: 0.6;
  }
`;

const ModalContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;

  .modal-top {
    display: flex;
    gap: 4rem;
    align-items: flex-end;
    padding-bottom: 0.5rem;
  }

  .info-text {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    flex: 1;
    gap: 1rem;
    color: #0f172a;
    font-size: 1.3rem;

    .title-row {
      margin-bottom: auto;
      display: flex;
      align-items: center;
      gap: 1.2rem;
      padding-top: 1rem;

      h3 {
        font-size: 2rem;
        color: #0f172a;
        margin: 0;
        font-weight: 300;
      }
      .status-dot {
        font-size: 1.3rem;
        color: #00b400;
        font-weight: 300;
        &::before {
          content: '● ';
          font-size: 1rem;
          vertical-align: middle;
        }
      }
    }
    p {
      margin: 0.3rem 0;
    }
  }
`;

const DocThumbnail = styled.div`
  width: 16rem;
  aspect-ratio: 3/4;
  background: rgba(117, 132, 156, 0.5);
  box-shadow: 4px 4px 4px 0 rgba(0, 0, 0, 0.5);
  flex-shrink: 0;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1.2rem;
  margin-top: 1.5rem;
`;

const Divider = styled.div`
  width: 100%;
  height: 1px;
  background-color: #0f172a99;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.25));
`;
const ActionButton = styled(Button)`
  font-size: 1.3rem;
  font-weight: 300;
  cursor: pointer;
`;
const ProgressSection = styled.div`
  padding-top: 1rem; 
`;
const ProgressLabel = styled.div`
  font-size: 1.3rem;
  color: #0F172A;
  font-weight: 300;
  margin-bottom: 1.2rem;
`;

const ProgressBarContainer = styled.div`
  width: 100%;
  height: 0.4rem;
  background-color: #f1f5f9;
  border-radius: 1rem;
  overflow: hidden;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.1);
`;

const ProgressBar = styled.div`
  width: ${(props) => props.$width}%;
  height: 100%;
  background: #1a61c4;
  border-radius: 10rem;
  transition: width 0.5s ease-out;
`;
