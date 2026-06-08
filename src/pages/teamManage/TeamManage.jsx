import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useDialog } from '../../context/DialogContext';
import {
  getMyOrganizations,
  getOrgMembers,
  inviteMember,
  removeMember,
} from '../../api/organization';

function TeamManage() {
  const { orgId } = useParams();
  const navigate = useNavigate();
  const activeOrg = useSelector((state) => state.auth.organization);
  const { showAlert, showConfirm } = useDialog();

  const [team, setTeam] = useState(null);
  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [isInviting, setIsInviting] = useState(false);
  const [inviteMsg, setInviteMsg] = useState('');

  const isAdmin = team?.my_role === 'admin';

  useEffect(() => {
    const fetch = async () => {
      setIsLoading(true);
      try {
        const [orgsRes, membersRes] = await Promise.all([
          getMyOrganizations(),
          getOrgMembers(orgId),
        ]);
        const found = orgsRes.data?.find((o) => String(o.id) === String(orgId));
        setTeam(found ?? null);
        setMembers(membersRes.data ?? []);
      } catch (err) {
        await showAlert('팀 정보를 불러오는데 실패했습니다.');
      } finally {
        setIsLoading(false);
      }
    };
    fetch();
  }, [orgId]);

  const handleInvite = async () => {
    if (!inviteEmail.trim()) return;
    setIsInviting(true);
    setInviteMsg('');
    try {
      await inviteMember(orgId, inviteEmail.trim());
      setInviteMsg('초대 이메일을 발송했습니다.');
      setInviteEmail('');
    } catch {
      await showAlert('초대에 실패했습니다. 이메일 주소를 다시 확인해주세요.');
    } finally {
      setIsInviting(false);
    }
  };

  const handleRemove = async (userId, userName) => {
    const ok = await showConfirm(`${userName}님을 팀에서 내보내시겠습니까?`);
    if (!ok) return;
    try {
      await removeMember(orgId, userId);
      setMembers((prev) => prev.filter((m) => m.user_id !== userId)); // id → user_id
    } catch {
      await showAlert('팀원 내보내기에 실패했습니다.');
    }
  };

  if (isLoading) return <LoadingMsg>불러오는 중...</LoadingMsg>;

  return (
    <Container>
      <SectionHeader>
        <div>
          <Title>{team?.name ?? '팀 관리'}</Title>
          <Sub>{isAdmin ? '관리자' : '멤버'}</Sub>
        </div>
      </SectionHeader>

      <Content>
        {/* 팀원 목록 */}
        <Card>
          <CardTitle>팀원 목록</CardTitle>
          <MemberList>
            {members.length === 0 && <EmptyMsg>팀원이 없습니다.</EmptyMsg>}
            {members.map((member) => (
              <MemberRow key={member.id}>
                <MemberAvatar>{member.user_name?.[0] ?? '?'}</MemberAvatar>
                <MemberInfo>
                  <span className="name">{member.user_name}</span>
                  <span className="email">{member.user_email}</span>
                </MemberInfo>
                <RoleBadge $role={member.role}>
                  {member.role === 'admin' ? '관리자' : '멤버'}
                </RoleBadge>
                {isAdmin && member.role !== 'admin' && (
                  <RemoveBtn
                    onClick={() =>
                      handleRemove(member.user_id, member.user_name)
                    }
                  >
                    내보내기
                  </RemoveBtn>
                )}
              </MemberRow>
            ))}
          </MemberList>
        </Card>

        {/* 초대 */}
        {isAdmin && (
          <Card>
            <CardTitle>팀원 초대</CardTitle>
            <InviteRow>
              <InviteInput
                type="email"
                placeholder="초대할 이메일 주소"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleInvite()}
              />
              <InviteBtn onClick={handleInvite} disabled={isInviting}>
                {isInviting ? '발송 중...' : '초대하기'}
              </InviteBtn>
            </InviteRow>
            {inviteMsg && (
              <InviteMsg $isError={inviteMsg.includes('실패')}>
                {inviteMsg}
              </InviteMsg>
            )}
          </Card>
        )}
      </Content>
    </Container>
  );
}

export default TeamManage;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 2rem 2rem 2rem;
  height: calc(100vh - 13rem);
  background-color: #fff;
  overflow-y: auto;
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 2rem;
  width: 100%;
  max-width: 70rem;
`;

const Title = styled.h2`
  color: #0f172a;
  font-size: 2rem;
  font-weight: 300;
  margin: 0;
`;

const Sub = styled.p`
  font-size: 1.3rem;
  color: #94a3b8;
  font-weight: 300;
  margin: 0.4rem 0 0;
`;

const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
  width: 100%;
  max-width: 70rem;
`;

const Card = styled.div`
  background: rgba(117, 132, 156, 0.03);
  box-shadow: 2px 2px 4px 0 rgba(0, 0, 0, 0.5);
  border-radius: 0.5rem;
  padding: 2.5rem;
`;

const CardTitle = styled.h3`
  font-size: 1.5rem;
  font-weight: 300;
  color: #0f172a;
  margin: 0 0 1.5rem;
`;

const MemberList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const MemberRow = styled.div`
  display: flex;
  align-items: center;
  gap: 1.2rem;
  padding: 1rem;
  border-radius: 0.5rem;
  transition: background 0.2s;
  &:hover {
    background: rgba(117, 132, 156, 0.05);
  }
`;

const MemberAvatar = styled.div`
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 50%;
  background: #1a61c4;
  color: #fafaf8;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
  font-weight: 500;
  flex-shrink: 0;
`;

const MemberInfo = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  .name {
    font-size: 1.4rem;
    color: #0f172a;
    font-weight: 300;
  }
  .email {
    font-size: 1.2rem;
    color: #94a3b8;
    font-weight: 300;
  }
`;

const RoleBadge = styled.span`
  font-size: 1.1rem;
  font-weight: 300;
  padding: 0.5rem 0.8rem;
  border-radius: 0.5rem;
  box-shadow: 2px 2px 4px 0 rgba(0, 0, 0, 0.2);
  background: ${(props) =>
    props.$role === 'admin'
      ? 'rgba(26, 97, 196, 0.1)'
      : 'rgba(117, 132, 156, 0.1)'};
  color: ${(props) => (props.$role === 'admin' ? '#1a61c4' : '#94a3b8')};
`;

const RemoveBtn = styled.button`
  background: none;
  border: 1px solid #ff0000;
  color: #ef4444;
  border-radius: 0.5rem;
  padding: 0.4rem 1rem;
  font-size: 1.2rem;
  font-weight: 300;
  font-family: 'GMarket Sans';
  cursor: pointer;
  transition: all 0.2s;
  &:hover {
    background: #ef4444;
    color: white;
  }
`;

const InviteRow = styled.div`
  display: flex;
  gap: 1rem;
`;

const InviteInput = styled.input`
  flex: 1;
  padding: 1rem 1.2rem;
  font-size: 1.3rem;
  font-family: 'GMarket Sans';
  font-weight: 300;
  border: 1px solid rgba(15, 23, 42, 0.2);
  border-radius: 0.5rem;
  outline: none;
  color: #0f172a;
  box-shadow: 2px 2px 4px 0 rgba(0, 0, 0, 0.2);

  &:focus {
    border-color: #1a61c4;
  }
  &::placeholder {
    color: #94a3b8;
  }
`;

const InviteBtn = styled.button`
  padding: 1rem 2rem;
  background: #1a61c4;
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-size: 1.3rem;
  font-weight: 300;
  font-family: 'GMarket Sans';
  cursor: pointer;
  white-space: nowrap;
  box-shadow: 2px 2px 4px 0 rgba(0, 0, 0, 0.2);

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

const InviteMsg = styled.p`
  margin: 1rem 0 0;
  font-size: 1.2rem;
  font-weight: 300;
  color: ${(props) => (props.$isError ? '#ef4444' : '#22c55e')};
`;

const EmptyMsg = styled.p`
  font-size: 1.3rem;
  color: #94a3b8;
  font-weight: 300;
  text-align: center;
  padding: 2rem 0;
`;

const LoadingMsg = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.6rem;
  color: #94a3b8;
  font-weight: 300;
`;
