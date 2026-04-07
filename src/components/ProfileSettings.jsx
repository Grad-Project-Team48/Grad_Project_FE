import React, { useState, useRef } from 'react';
import styled from 'styled-components';
import Button from './Button';
import CloseIcon from '../assets/icon_close.svg';
import UserProfileIcon from '../assets/icon_user_profile.svg';

export default function ProfileSettings({ isOpen, onClose, currentUser }) {
  const fileInputRef = useRef(null);

  // 모달 및 섹션 상태
  const [mode, setMode] = useState('view'); // 'view' | 'edit'
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [showPwFields, setShowPwFields] = useState(false);

  // 데이터 상태
  const [name, setName] = useState(currentUser?.name || '');
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwError, setPwError] = useState('');

  // 이미지 상태
  const [previewImg, setPreviewImg] = useState(null);

  const isDirty =
    name !== currentUser?.name || newPw !== '' || currentPw !== '';

  const resetAndClose = () => {
    setMode('view');
    setShowPwFields(false);
    setName(currentUser?.name || '');
    setCurrentPw('');
    setNewPw('');
    setConfirmPw('');
    setPwError('');
    setPreviewImg(null);
    onClose();
  };

  const handleCloseAttempt = () => {
    if (mode === 'edit' && isDirty) {
      if (
        window.confirm(
          '수정 중인 내용이 있습니다. 저장하지 않고 나가시겠습니까?',
        )
      ) {
        resetAndClose();
      }
    } else {
      resetAndClose();
    }
  };

  const handleImgChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreviewImg(reader.result);
      reader.readAsDataURL(file);
      alert('프로필 이미지가 변경되었습니다.');
    }
  };

  const handleSave = async () => {
    if (showPwFields) {
      if (!currentPw) return setPwError('현재 비밀번호를 입력해주세요.');
      if (newPw !== confirmPw)
        return setPwError('새 비밀번호가 일치하지 않습니다.');
    }
    alert('변경사항이 저장되었습니다.');
    setMode('view');
    setShowPwFields(false);
  };

  if (!isOpen) return null;

  return (
    <>
      <ModalOverlay onClick={handleCloseAttempt}>
        <ModalContent onClick={(e) => e.stopPropagation()}>
          <CloseBtn onClick={handleCloseAttempt}>
            <img src={CloseIcon} alt="close" />
          </CloseBtn>
          <Title>프로필 설정</Title>

          <ViewArea>
            {/* 1. View 모드에서만 사진 영역 노출 */}
            {mode === 'view' && (
              <ProfileSection>
                <ProfileCircle
                  src={previewImg || currentUser?.profileImg || UserProfileIcon}
                />
                <input
                  type="file"
                  ref={fileInputRef}
                  hidden
                  accept="image/*"
                  onChange={handleImgChange}
                />
                <EditImgBtn onClick={() => fileInputRef.current.click()}>
                  편집
                </EditImgBtn>
              </ProfileSection>
            )}

            <UserInfoDisplay>
              {/* 닉네임 섹션 (공통이나 View/Edit 디자인 다름) */}
              <InputGroup>
                {mode === 'view' ? (
                  <ValueText>{currentUser?.name}</ValueText>
                ) : (
                  <StyledInput
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="새 닉네임을 입력하세요."
                  />
                )}
              </InputGroup>

              {/* 2. View 모드에서만 이메일 노출 (Edit 시 숨김) */}
              {mode === 'view' && (
                <InputGroup>
                  <ValueText>{currentUser?.email}</ValueText>
                </InputGroup>
              )}

              {/* 3. Edit 모드에서만 비밀번호 수정 섹션 노출 */}
              {mode === 'edit' && (
                <InputGroup>
                  <Label>비밀번호</Label>
                  {!showPwFields ? (
                    <PwEditTrigger onClick={() => setShowPwFields(true)}>
                      비밀번호 수정하기
                    </PwEditTrigger>
                  ) : (
                    <PwFieldContainer>
                      <StyledInput
                        type="password"
                        placeholder="현재 비밀번호"
                        value={currentPw}
                        onChange={(e) => {
                          setCurrentPw(e.target.value);
                          setPwError('');
                        }}
                        $isError={!!pwError}
                      />
                      <StyledInput
                        type="password"
                        placeholder="새 비밀번호"
                        value={newPw}
                        onChange={(e) => setNewPw(e.target.value)}
                      />
                      <StyledInput
                        type="password"
                        placeholder="새 비밀번호 확인"
                        value={confirmPw}
                        onChange={(e) => setConfirmPw(e.target.value)}
                      />
                      {pwError && <ErrorMsg>{pwError}</ErrorMsg>}
                    </PwFieldContainer>
                  )}
                </InputGroup>
              )}
            </UserInfoDisplay>

            <ActionArea>
              {mode === 'view' ? (
                <>
                  <Button
                    backgroundColor="main"
                    borderRadius="0.5rem"
                    width="100%"
                    onClick={() => setMode('edit')}
                  >
                    정보 수정
                  </Button>
                  <DeleteLink onClick={() => setIsDeleteOpen(true)}>
                    계정 삭제
                  </DeleteLink>
                </>
              ) : (
                <div style={{ display: 'flex', gap: '1rem', width: '100%' }}>
                  <Button
                    backgroundColor="sub"
                    width="40%"
                    onClick={() => {
                      setMode('view');
                      setShowPwFields(false);
                    }}
                  >
                    취소
                  </Button>
                  <Button
                    backgroundColor="main"
                    width="60%"
                    onClick={handleSave}
                  >
                    변경사항 저장
                  </Button>
                </div>
              )}
            </ActionArea>
          </ViewArea>
        </ModalContent>
      </ModalOverlay>

      {/* 회원 탈퇴 모달 */}
      {isDeleteOpen && (
        <DeleteOverlay onClick={() => setIsDeleteOpen(false)}>
          <DeleteContent onClick={(e) => e.stopPropagation()}>
            <CloseBtn onClick={() => setIsDeleteOpen(false)}>
              <img src={CloseIcon} alt="close" />
            </CloseBtn>
            <DeleteTitle>정말 계정을 삭제하시겠습니까?</DeleteTitle>
            <DeleteDesc>비밀번호 확인 후 탈퇴가 완료됩니다.</DeleteDesc>
            <StyledInput type="password" placeholder="비밀번호 입력" />
            <ConfirmLink
              onClick={() => {
                alert('탈퇴 처리되었습니다.');
                resetAndClose();
              }}
            >
              확인
            </ConfirmLink>
          </DeleteContent>
        </DeleteOverlay>
      )}
    </>
  );
}

// --- Styles (동일하게 유지) ---
const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(15, 23, 42, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
`;
const ModalContent = styled.div`
  background: #fff;
  box-shadow: 2px 2px 4px 0 rgba(0, 0, 0, 0.5);
  width: 50rem;
  height: 42.3rem;
  padding: 40px;
  position: relative;
`;
const Title = styled.h2`
  font-size: 1.8rem;
  font-weight: 300;
  margin-bottom: 2rem;
`;
const ViewArea = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
`;
const ProfileSection = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
`;
const ProfileCircle = styled.img`
  width: 8rem;
  height: 8rem;
  border-radius: 50%;
  object-fit: cover;
  background: #f1f5f9;
  border: none;
`;
const EditImgBtn = styled.button`
  width: 6rem;
  background: none;
  color: #0f172a;
  padding: 1rem 1.2rem;
  border-radius: 0.5rem;
  border: none;
  cursor: pointer;
  font-family: 'Gmarket Sans';
  font-size: 1.3rem;
  font-weight: 300;
  &:hover {
    transition: all 0.2s ease;
    background-color: rgba(117, 132, 156, 0.3);
  }
`;
const UserInfoDisplay = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 15px;
`;
const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;
const Label = styled.label`
  font-size: 1.3rem;
  font-weight: 600;
  color: #334155;
`;
const ValueText = styled.div`
  font-size: 1.4rem;
  color: #64748b;
  padding: 5px 0;
`;
const StyledInput = styled.input`
  width: 100%;
  padding: 10px;
  border: 1px solid ${(props) => (props.$isError ? '#ef4444' : '#cbd5e1')};
  border-radius: 6px;
  font-size: 1.3rem;
`;
const PwEditTrigger = styled.button`
  width: 100%;
  padding: 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #f8fafc;
  color: #64748b;
  cursor: pointer;
  text-align: left;
  font-size: 1.3rem;
`;
const PwFieldContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: #f8fafc;
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
`;
const ErrorMsg = styled.span`
  color: #ef4444;
  font-size: 1.1rem;
`;
const ActionArea = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  margin-top: 15px;
`;
const DeleteLink = styled.span`
  color: rgba(148, 163, 184, 0.8);
  text-decoration: underline;
  cursor: pointer;
  font-size: 1.2rem;
  font-weight: 300;
`;
const CloseBtn = styled.div`
  position: absolute;
  top: 20px;
  right: 20px;
  cursor: pointer;
  img {
    width: 16px;
    opacity: 0.5;
  }
`;
const DeleteOverlay = styled(ModalOverlay)`
  z-index: 3000;
  background: rgba(0, 0, 0, 0.6);
`;
const DeleteContent = styled(ModalContent)`
  width: 360px;
  text-align: center;
`;
const DeleteTitle = styled.h3`
  font-size: 1.6rem;
  margin-bottom: 10px;
`;
const DeleteDesc = styled.p`
  font-size: 1.2rem;
  color: #64748b;
  margin-bottom: 15px;
`;
const ConfirmLink = styled.span`
  font-weight: 600;
  text-decoration: underline;
  cursor: pointer;
  display: block;
  margin-top: 10px;
`;
