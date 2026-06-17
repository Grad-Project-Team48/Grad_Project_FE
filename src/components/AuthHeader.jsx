import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Outlet, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useDialog } from '../context/DialogContext';
import useOutsideClick from '../hooks/useOutsideClick';
import Dropdown from './Dropdown';
import Notification from './Notification';
import ToggleIcon from '../assets/btn_toggle.svg';
import NoticeIcon from '../assets/icon_notice.svg';
import UserProfile from '../assets/icon_user_profile.svg';
import Logo from './logo/Logo';
import { logout as apiLogout } from '../api/auth';
import { logout as reduxLogout } from '../redux/slices/authSlice';
import { getUnreadCount } from '../api/notifications';

export default function AuthHeader() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { showAlert, showConfirm } = useDialog();

  const { user } = useSelector((state) => state.auth);
  const [isNoticeOpen, setIsNoticeOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const userSectionRef = useRef(null);
  const noticeSectionRef = useRef(null);

  useOutsideClick(noticeSectionRef, () => setIsNoticeOpen(false));

  const fetchCount = useCallback(async () => {
    try {
      const res = await getUnreadCount();
      setUnreadCount(res.data?.unread_count ?? 0);
    } catch {}
  }, []);

  useEffect(() => {
    fetchCount();
    const interval = setInterval(fetchCount, 30000);
    return () => clearInterval(interval);
  }, [fetchCount]);

  const handleLogout = async () => {
    const ok = await showConfirm('로그아웃 하시겠습니까?');
    if (!ok) return;
    try {
      await apiLogout();
      dispatch(reduxLogout());
      navigate('/login', { replace: true });
    } catch (error) {
      await showAlert('로그아웃에 실패했습니다.');
      dispatch(reduxLogout());
      navigate('/login');
    }
  };

  return (
    <>
      <HeaderContainer>
        <UserSection>
          <UserAvatar>{user?.name?.[0] ?? '?'}</UserAvatar>
          <UserName>{user?.name || '사용자'}</UserName>
          <NoticeSection ref={noticeSectionRef}>
            <NoticeBtn onClick={() => setIsNoticeOpen(!isNoticeOpen)}>
              <img src={NoticeIcon} alt="notice" />
              {unreadCount > 0 && <RedDot />}
            </NoticeBtn>
            {isNoticeOpen && (
              <Dropdown width="39rem" left="0" top="7rem">
                <Notification
                  onClose={() => {
                    setIsNoticeOpen(false);
                    fetchCount();
                  }}
                />
              </Dropdown>
            )}
          </NoticeSection>
        </UserSection>

        <LogoWrapper onClick={() => navigate('/dashboard')}>
          <Logo size={30} />
        </LogoWrapper>

        <LogoutBtn onClick={handleLogout}>로그아웃</LogoutBtn>
      </HeaderContainer>
    </>
  );
}

const HeaderContainer = styled.header`
  width: 100%;
  height: 7rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 3rem;
  background-color: #fafaf8;
  box-shadow: 0 2px 10px 0 rgba(0, 0, 0, 0.25);
  position: sticky;
  position: relative;
  top: 0;
  z-index: 1000;
`;

const UserSection = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  cursor: pointer;
  position: relative;
  padding: 0.6rem 1rem;
`;

const UserAvatar = styled.div`
  width: 3.8rem;
  height: 3.8rem;
  border-radius: 50%;
  background: #2f3d55;
  color: #fafaf8;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.6rem;
  font-weight: 500;
`;

const UserName = styled.span`
  font-size: 2rem;
  font-weight: 300;
  color: #0f172a;
`;

const LogoWrapper = styled.div`
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  cursor: pointer;
  transition: opacity 0.2s;
  &:hover {
    opacity: 0.8;
  }
`;

const MenuItem = styled.div`
  padding: 0.8rem 0.8rem;
  margin: 0.4rem 0.4rem;
  font-size: 1.3rem;
  font-weight: 300;
  color: #0f172a;
  cursor: pointer;
  border-radius: 0.5rem;
  transition: background-color 0.2s ease;
  &:hover {
    background-color: rgba(117, 132, 156, 0.3);
  }
`;

const NoticeSection = styled.div`
  position: relative;
`;

const NoticeBtn = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.8rem;
  border-radius: 0.8rem;
  position: relative;
  transition: all 0.2s;
  &:hover {
    background-color: rgba(117, 132, 156, 0.3);
  }
  img {
    width: 2rem;
  }
`;

const RedDot = styled.div`
  position: absolute;
  top: 0.8rem;
  right: 0.7rem;
  width: 0.4rem;
  height: 0.4rem;
  background-color: #ff0000;
  border-radius: 50%;
`;

const LogoutBtn = styled.button`
  padding: 0.8rem 2rem;
  background: none;
  border: 1px solid #2f3d55;
  border-radius: 0.5rem;
  font-size: 1.4rem;
  font-family: 'GMarket Sans';
  font-weight: 300;
  color: #2f3d55;
  cursor: pointer;
  transition: all 0.2s;
  &:hover {
    background: #2f3d55;
    color: #fafaf8;
  }
`;
