import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import Button from '../../components/Button';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  getInvitation,
  acceptInvitation,
  switchOrganization,
  getMyOrganizations,
} from '../../api/organization';
import { setOrganization } from '../../redux/slices/authSlice';
import { useDialog } from '../../context/DialogContext';

function InvitationAccept() {
  const { token } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
  const { showAlert } = useDialog();

  const [invitation, setInvitation] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAccepting, setIsAccepting] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) {
      navigate(`/login?redirect=/invitations/${token}/accept`);
      return;
    }
    const fetch = async () => {
      try {
        const res = await getInvitation(token);
        setInvitation(res.data);
      } catch {
        await showAlert('유효하지 않거나 만료된 초대 링크입니다.');
        navigate('/');
      } finally {
        setIsLoading(false);
      }
    };
    fetch();
  }, [token, isLoggedIn]);

  const handleAccept = async () => {
    setIsAccepting(true);
    try {
      const res = await acceptInvitation(token);
      // 합류한 팀으로 바로 전환 (실패해도 합류 자체는 완료)
      try {
        const orgId = res.data?.organization_id ?? invitation?.organization_id;
        await switchOrganization(orgId);
        const orgs = await getMyOrganizations();
        const joined = orgs.data?.find((o) => o.id === orgId);
        if (joined) dispatch(setOrganization(joined));
      } catch {}
      await showAlert(
        `${invitation?.organization_name ?? '팀'}에 합류했습니다.`,
      );
      navigate('/dashboard');
    } catch {
      await showAlert('팀 합류에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsAccepting(false);
    }
  };

  if (isLoading) return <Center>불러오는 중...</Center>;

  return (
    <Container>
      <Card>
        <Title>팀 초대</Title>
        <Desc>
          <strong>{invitation?.organization_name ?? '팀'}</strong>에
          초대되었습니다. 수락하시겠습니까?
        </Desc>
        <BtnGroup>
          <ActionBtn
            onClick={handleAccept}
            disabled={isAccepting}
            borderRadius="0.5rem"
            padding="1.2rem 2.5rem"
            fontSize="1.4rem"
          >
            {isAccepting ? '수락 중...' : '초대 수락'}
          </ActionBtn>
          <CancelBtn
            onClick={() => navigate('/')}
            borderRadius="0.5rem"
            padding="1.2rem 2.5rem"
            fontSize="1.4rem"
            backgroundColor="sub"
            fontColor="#0F172A"
          >
            거절
          </CancelBtn>
        </BtnGroup>
      </Card>
    </Container>
  );
}

export default InvitationAccept;

const Container = styled.div`
  width: 100vw;
  height: 100vh;
  background: #0f172ab2;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const Card = styled.div`
  background: #fafaf8;
  padding: 4rem;
  width: 44rem;
  border-radius: 0.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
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

const BtnGroup = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
`;

const ActionBtn = styled(Button)`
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

const CancelBtn = styled(Button)`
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
