import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Outlet, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useDialog } from '../context/DialogContext';
import useOutsideClick from '../hooks/useOutsideClick';
import Dropdown from './Dropdown';
import Notification from './Notification';
import ProfileSettings from './ProfileSettings';
import ToggleIcon from '../assets/btn_toggle.svg';
import NoticeIcon from '../assets/icon_notice.svg';
import UserProfile from '../assets/icon_user_profile.svg';
import { logout as apiLogout } from '../api/auth';
import { logout as reduxLogout } from '../redux/slices/authSlice';
import { getUnreadCount } from '../api/notifications';

export default function AuthHeader() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { showAlert } = useDialog();

  const { user } = useSelector((state) => state.auth);
  const [isUserOpen, setIsUserOpen] = useState(false);
  const [isNoticeOpen, setIsNoticeOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const userSectionRef = useRef(null);
  const noticeSectionRef = useRef(null);

  useOutsideClick(userSectionRef, () => setIsUserOpen(false));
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
        <UserSection
          ref={userSectionRef}
          onClick={() => setIsUserOpen(!isUserOpen)}
        >
          <ProfileWrapper>
            {user?.profileImg ? (
              <img src={user.profileImg} alt="user profile" />
            ) : (
              <UserAvatar>{user?.name?.[0] ?? '?'}</UserAvatar>
            )}
          </ProfileWrapper>
          <UserNameWrapper>
            <UserName>{user?.name || '사용자'}</UserName>
            <ToggleBtn
              src={ToggleIcon}
              $isOpen={isUserOpen}
              alt="profile toggle"
            />
          </UserNameWrapper>
          {isUserOpen && (
            <Dropdown width="26rem" left="0" top="7.2rem">
              <MenuItem
                onClick={() => {
                  setIsProfileModalOpen(true);
                  setIsUserOpen(false);
                }}
              >
                프로필 설정
              </MenuItem>
              <MenuItem onClick={handleLogout}>로그아웃</MenuItem>
            </Dropdown>
          )}
        </UserSection>

        <NoticeSection ref={noticeSectionRef}>
          <NoticeBtn onClick={() => setIsNoticeOpen(!isNoticeOpen)}>
            <img src={NoticeIcon} alt="notice" />
            {unreadCount > 0 && <RedDot />}
          </NoticeBtn>
          {isNoticeOpen && (
            <Dropdown width="39rem" right="0" top="7rem">
              <Notification
                onClose={() => {
                  setIsNoticeOpen(false);
                  fetchCount();
                }}
              />
            </Dropdown>
          )}
        </NoticeSection>
      </HeaderContainer>

      <ProfileSettings
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        currentUser={user}
      />
      <MainContent>
        <Outlet />
      </MainContent>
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

const ProfileWrapper = styled.div`
  display: flex;
  align-items: center;
  img {
    width: 3.8rem;
    height: 3.8rem;
    border-radius: 50%;
    object-fit: cover;
  }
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

const UserNameWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 0.3rem;
`;

const UserName = styled.span`
  font-size: 2rem;
  font-weight: 300;
  color: #0f172a;
`;

const ToggleBtn = styled.img`
  width: 1.6rem;
  transition: transform 0.2s;
  transform: ${(props) => (props.$isOpen ? 'rotate(180deg)' : 'rotate(0)')};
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

const MainContent = styled.main`
  padding-top: 7rem;
  min-height: calc(100vh - 7rem);
`;
