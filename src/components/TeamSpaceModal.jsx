import React, { useState } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { useDialog } from '../context/DialogContext';
import CloseIcon from '../assets/icon_close.svg';
import Button from './Button';

function TeamSpaceModal({ isOpen, onClose, onCreateTeam }) {
  const navigate = useNavigate();
  const [teamName, setTeamName] = useState('');
  const [isCreated, setIsCreated] = useState(false);
  const { showAlert, showConfirm } = useDialog();
  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!teamName.trim()) {
      await showAlert('팀 이름을 입력해 주세요.');
      return;
    }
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

        <ModalTitle>팀 생성</ModalTitle>

        {!isCreated ? (
          <FormContainer>
            <Label>팀 이름</Label>
            <Input
              placeholder="팀 이름을 입력하세요."
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              autoFocus
            />
            <Description>
              영문, 한글, 숫자 조합 100자 이내로 작성하세요.
            </Description>
            <BtnGroup>
              <SubmitButton
                type="button"
                width="11rem"
                backgroundColor="main"
                borderRadius="0.5rem"
                fontSize="2rem"
                color="white"
                onClick={handleSubmit}
              >
                확인
              </SubmitButton>
            </BtnGroup>
          </FormContainer>
        ) : (
          <ConfirmContainer>
            <ConfirmMsg>
              <strong>{teamName.trim()}</strong>
              {teamName.trim().endsWith('팀') ? '이' : ' 팀이'} 생성되었습니다.
              <br />
              대시보드로 이동할까요?
            </ConfirmMsg>
            <BtnGroup>
              <SubmitButton
                type="button"
                width="19rem"
                backgroundColor="main"
                borderRadius="0.5rem"
                fontSize="1.6rem"
                color="white"
                onClick={() => {
                  handleClose();
                  navigate('/dashboard/');
                }}
              >
                대시보드로 이동
              </SubmitButton>
              <CancelButton
                type="button"
                width="11rem"
                backgroundColor="sub"
                borderRadius="0.5rem"
                fontSize="1.6rem"
                color="white"
                onClick={handleClose}
              >
                취소
              </CancelButton>
            </BtnGroup>
          </ConfirmContainer>
        )}
      </ModalContainer>
    </ModalOverlay>
  );
}

export default TeamSpaceModal;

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
  z-index: 3000;
`;

const ModalContainer = styled.div`
  background-color: #fafaf8;
  width: 45rem;
  padding: 4rem;
  position: relative;
  border-radius: 0.5rem;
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
  }
`;

const ModalTitle = styled.h2`
  font-size: 2rem;
  font-weight: 300;
  color: #0f172a;
  margin-bottom: 4rem;
  text-align: center;
`;

const FormContainer = styled.div`
  display: flex;
  flex-direction: column;
`;

const Label = styled.label`
  font-size: 1.3rem;
  font-weight: 300;
  color: #0f172a;
  margin-bottom: 1rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 1rem;
  font-size: 1.4rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.5rem;
  outline: none;
  font-family: 'GMarket Sans';
  &:focus {
    border-color: #1a61c4;
  }
`;

const Description = styled.p`
  font-size: 1.2rem;
  font-weight: 300;
  color: #94a3b8;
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
  justify-content: center;
`;

const SubmitButton = styled(Button)`
  flex: 1;
  height: 4.5rem;
  font-size: 1.5rem;
  background-color: #2f3d55;
  color: #fff;
  border-radius: 0.5rem;
`;

const CancelButton = styled(Button)`
  flex: 1;
  height: 4.5rem;
  font-size: 1.5rem;
  background-color: #f1f5f9;
  color: #0f172a;
  border-radius: 0.5rem;
`;
