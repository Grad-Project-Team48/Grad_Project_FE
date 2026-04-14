import React from 'react';
import styled from 'styled-components';
import CloseIcon from '../../../assets/icon_close.svg';
import Button from '../../../components/Button';

function TrashedDocInfo({ isOpen, onClose, docInfo, onRestore, onDelete }) {
  if (!isOpen || !docInfo) return null;

  return (
    <>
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
                </div>
                <p>팀: {docInfo.team || '팀 01'}</p>
                <p>공유자: {docInfo.owner || '관리자'}</p>
                <p>생성일: {docInfo.date || '2026.00.00'}</p>
                <p>수정일: {docInfo.updateDate || '2026.00.00'}</p>

                <ButtonGroup>
                  <ActionButton borderRadius="0.5rem" onClick={onRestore}>문서 복구</ActionButton>
                  <ActionButton borderRadius="0.5rem" danger onClick={onDelete}>
                    영구 삭제
                  </ActionButton>
                </ButtonGroup>
              </div>
            </div>
          </ModalContent>
        </ModalContainer>
      </ModalOverlay>
    </>
  );
}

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
  background: white;
  padding: 4rem;
  width: 52rem;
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
    opacity: 1;
  }
`;
const ModalContent = styled.div`
  .modal-top {
    display: flex;
    gap: 4rem;
    align-items: stretch;
    padding-bottom: 1rem;
    padding-top: 1rem;
  }

  .info-text {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    flex: 1;
    gap: 0.3rem;
    color: #0f172a;
    font-size: 1.3rem;
    font-weight: 300;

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
    }
  }
  p {
    margin: 0.3rem 0;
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
  /* margin-top: 1.5rem; */
  margin-bottom: -0.3rem;
`;

const ActionButton = styled(Button)`
  font-size: 1.3rem;
  font-weight: 300;
  cursor: pointer;
`;

export default TrashedDocInfo;
