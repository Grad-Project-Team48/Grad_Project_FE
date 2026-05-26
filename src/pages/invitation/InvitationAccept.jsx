import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { getInvitation, acceptInvitation } from '../../api/organization';

function InvitationAccept() {
  const { token } = useParams();
  const navigate = useNavigate();
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);

  const [invitation, setInvitation] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAccepting, setIsAccepting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLoggedIn) {
      navigate(`/login?redirect=/invitations/${token}`);
      return;
    }
    const fetch = async () => {
      try {
        const res = await getInvitation(token);
        setInvitation(res.data);
      } catch {
        setError('유효하지 않거나 만료된 초대 링크입니다.');
      } finally {
        setIsLoading(false);
      }
    };
    fetch();
  }, [token, isLoggedIn]);

  const handleAccept = async () => {
    setIsAccepting(true);
    try {
      await acceptInvitation(token);
      alert(`${invitation?.organization_name ?? '팀'}에 합류했습니다!`);
      navigate('/dashboard');
    } catch {
      setError('초대 수락에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsAccepting(false);
    }
  };

  if (isLoading) return <Center>불러오는 중...</Center>;

  return (
    <Container>
      <Card>
        {error ? (
          <>
            <ErrorIcon>⚠️</ErrorIcon>
            <Title>초대 링크 오류</Title>
            <Desc>{error}</Desc>
            <ActionBtn onClick={() => navigate('/')}>홈으로 가기</ActionBtn>
          </>
        ) : (
          <>
            <Title>팀 초대</Title>
            <Desc>
              <strong>{invitation?.organization_name ?? '팀'}</strong>에
              초대받았습니다. 수락하시겠습니까?
            </Desc>
            {invitation?.invited_by && (
              <InvitedBy>초대한 사람: {invitation.invited_by}</InvitedBy>
            )}
            <BtnGroup>
              <CancelBtn onClick={() => navigate('/')}>거절</CancelBtn>
              <ActionBtn onClick={handleAccept} disabled={isAccepting}>
                {isAccepting ? '수락 중...' : '초대 수락'}
              </ActionBtn>
            </BtnGroup>
          </>
        )}
      </Card>
    </Container>
  );
}

export default InvitationAccept;

const Container = styled.div`
  width: 100vw;
  height: 100vh;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const Card = styled.div`
  background: #fafaf8;
  padding: 4rem;
  box-shadow: 2px 2px 4px 0 rgba(0, 0, 0, 0.5);
  width: 44rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
`;

const ErrorIcon = styled.div`
  font-size: 4rem;
`;

const Title = styled.h2`
  font-size: 2.4rem;
  font-weight: 300;
  color: #0f172a;
  margin: 0;
`;

const Desc = styled.p`
  font-size: 1.5rem;
  font-weight: 300;
  color: #0f172a;
  text-align: center;
  margin: 0;
  line-height: 1.6;
  strong {
    font-weight: 500;
  }
`;

const InvitedBy = styled.p`
  font-size: 1.3rem;
  font-weight: 300;
  color: #94a3b8;
  margin: 0;
`;

const BtnGroup = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
`;

const ActionBtn = styled.button`
  padding: 1rem 2.5rem;
  background: #1a61c4;
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-size: 1.4rem;
  font-weight: 300;
  font-family: 'GMarket Sans';
  cursor: pointer;
  transition: background 0.2s;
  &:hover:not(:disabled) {
    background: #1450a3;
  }
  &:disabled {
    background: #e2e8f0;
    color: #94a3b8;
    cursor: not-allowed;
  }
`;

const CancelBtn = styled.button`
  padding: 1rem 2.5rem;
  background: none;
  border: 1px solid #cbd5e1;
  border-radius: 0.5rem;
  font-size: 1.4rem;
  font-weight: 300;
  font-family: 'GMarket Sans';
  color: #64748b;
  cursor: pointer;
  &:hover {
    background: #f1f5f9;
  }
`;

const Center = styled.div`
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.6rem;
  color: #94a3b8;
  font-weight: 300;
`;
