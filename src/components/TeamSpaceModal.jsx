import React, { useState } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import CloseIcon from '../assets/icon_close.svg';
import Button from './Button';

function TeamSpaceModal({ isOpen, onClose, onCreateTeam }) {
  const navigate = useNavigate();
  const [teamName, setTeamName] = useState('');
  const [isCreated, setIsCreated] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!teamName.trim()) return;
    onCreateTeam(teamName.trim());
    setIsCreated(true);
  };

  const handleClose = () => {
    setTeamName('');
    setIsCreated(false);
    onClose();
  };

  return (
    <ModalOverlay onClick={handleClose}>
      <ModalContainer onClick={(e) => e.stopPropagation()}>
        <CloseButton onClick={handleClose}>
          <img src={CloseIcon} alt="닫기" />
        </CloseButton>

        <ModalTitle>팀스페이스 생성</ModalTitle>

        {!isCreated ? (
          <FormContainer>
            <Label>팀스페이스 이름</Label>
            <Input
              placeholder="팀 이름을 입력하세요."
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              autoFocus
            />
            <Description>영문, 한글, 숫자 조합 100자 이내로 작성하세요.</Description>
            <SubmitButton $primary onClick={handleSubmit}>
              확인
            </SubmitButton>
          </FormContainer>
        ) : (
          <ConfirmContainer>
            <ConfirmMsg>
              <strong>{teamName}</strong>의 팀스페이스가 생성되었습니다.<br />
              대시보드로 이동할까요?
            </ConfirmMsg>
            <BtnGroup>
              <SubmitButton
                $primary
                onClick={() => {
                  handleClose();
                  navigate('/dashboard/personal'); // API 연결 후 실제 ID로 교체
                }}
              >
                대시보드로 이동
              </SubmitButton>
              <CancelButton onClick={handleClose}>취소</CancelButton>
            </BtnGroup>
          </ConfirmContainer>
        )}
      </ModalContainer>
    </ModalOverlay>
  );
}

export default TeamSpaceModal;

// --- 스타일 정의 ---

const ModalOverlay = styled.div`
  position: fixed;
  top: 0; left: 0;
  width: 100vw; height: 100vh;
  background-color: #0f172ab2;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;
`;

const ModalContainer = styled.div`
  background-color: #fff;
  width: 45rem;
  padding: 4rem;
  border-radius: 0.5rem;
  position: relative;
`;

const CloseButton = styled.button`
  position: absolute;
  top: 2rem; right: 2rem;
  background: none; border: none; cursor: pointer;
  img { width: 2.5rem; opacity: 0.5; }
`;

const ModalTitle = styled.h2`
  font-size: 1.8rem;
  font-weight: 500;
  color: #0f172a;
  margin-bottom: 2.5rem;
  text-align: center;
`;

const FormContainer = styled.div`
  display: flex;
  flex-direction: column;
`;

const Label = styled.label`
  font-size: 1.4rem;
  font-weight: 500;
  color: #0f172a;
  margin-bottom: 1rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 1.2rem;
  font-size: 1.4rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.4rem;
  outline: none;
  font-family: 'GMarket Sans';
  &:focus { border-color: #1a61c4; }
`;

const Description = styled.p`
  font-size: 1.2rem;
  color: #64748b;
  margin-top: 0.8rem;
  margin-bottom: 3rem;
`;

const ConfirmContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
`;

const ConfirmMsg = styled.p`
  font-size: 1.4rem;
  font-weight: 300;
  color: #0f172a;
  text-align: center;
  line-height: 1.8;
  strong {
    font-weight: 500;
  }
`;

const BtnGroup = styled.div`
  display: flex;
  gap: 1rem;
`;

const SubmitButton = styled(Button)`
  flex: 1;
  height: 4.5rem;
  font-size: 1.5rem;
  background-color: #1a61c4;
  color: #fff;
  border-radius: 0.4rem;
`;

const CancelButton = styled(Button)`
  flex: 1;
  height: 4.5rem;
  font-size: 1.5rem;
  background-color: #f1f5f9;
  color: #0f172a;
  border-radius: 0.4rem;
`;