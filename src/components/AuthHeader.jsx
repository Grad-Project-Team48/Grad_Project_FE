import React, { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styled from 'styled-components';
import { Outlet, useNavigate } from 'react-router-dom';
import useOutsideClick from '../hooks/useOutsideClick';
import Dropdown from './Dropdown';
import ProfileSettings from './ProfileSettings';
import ToggleIcon from '../assets/btn_toggle.svg';
import NoticeIcon from '../assets/icon_notice.svg';
import UserProfile from '../assets/icon_user_profile.svg';
import { logout as apiLogout } from '../api/auth';
import { logout as reduxLogout } from '../redux/slices/authSlice';

export default function AuthHeader() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  // 유저 정보/ 알림 토글 열림 여부
  const [isUserOpen, setIsUserOpen] = useState(false);
  const [isNoticeOpen, setIsNoticeOpen] = useState(false);
  // 알림 있다고 가정
  const [hasNotification] = useState(true);

  // 프로필 설정 모달 상태 추가...
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const userSectionRef = useRef(null);
  const noticeSectionRef = useRef(null);

  useOutsideClick(userSectionRef, () => setIsUserOpen(false));
  useOutsideClick(noticeSectionRef, () => setIsNoticeOpen(false));
  const handleLogout = async () => {
    try {
      await apiLogout();

      dispatch(reduxLogout());

      navigate('/login', { replace: true });
    } catch (error) {
      console.error('로그아웃 오류:', error);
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
            <div className="user-profile">
              <img src={user?.profileImg || UserProfile} alt="user profile" />
            </div>
          </ProfileWrapper>
          <UserNameWrapper>
            <UserName>{user?.name || '사용자'}</UserName>
            <ToggleBtn
              src={ToggleIcon}
              $isOpen={isUserOpen}
              alt="profile toggle"
            />
          </UserNameWrapper>
          {/* 유저 정보 설정 드롭다운 */}
          {isUserOpen && (
            <Dropdown width="26rem" left="0" top="7.2rem">
              <MenuItem onClick={() => setIsProfileModalOpen(true)}>
                프로필 설정
              </MenuItem>
              <MenuItem onClick={handleLogout}>로그아웃</MenuItem>
            </Dropdown>
          )}
        </UserSection>

        <NoticeSection ref={noticeSectionRef}>
          <NoticeBtn onClick={() => setIsNoticeOpen(!isNoticeOpen)}>
            <img src={NoticeIcon} alt="notice" />
            {hasNotification && <RedDot />}
          </NoticeBtn>

          {/* 알림 드롭다운 */}
          {isNoticeOpen && (
            <Dropdown width="36rem" right="0" top="7rem">
              <NoticeHeader>모든 알림</NoticeHeader>
              <Divider />
              <NoticeList>
                {hasNotification ? (
                  <>
                    <NoticeItem>
                      새로운 문서 '프로젝트_최종'이 공유되었습니다.
                    </NoticeItem>
                    <NoticeItem>
                      dahyungRyu님이 회원님을 팀 01에 초대했습니다.
                    </NoticeItem>
                    <NoticeItem>
                      마스킹 검사가 완료되었습니다. 결과를 확인하세요.
                    </NoticeItem>
                    <NoticeItem>
                      비밀번호 변경이 성공적으로 완료되었습니다.
                    </NoticeItem>
                    <NoticeItem>
                      시스템 점검 안내: 내일 새벽 2시부터 4시까지.
                    </NoticeItem>
                    <NoticeItem>새로운 공지사항이 등록되었습니다.</NoticeItem>
                  </>
                ) : (
                  <EmptyMsg>최근 알림이 없습니다.</EmptyMsg>
                )}
              </NoticeList>
            </Dropdown>
          )}
        </NoticeSection>
      </HeaderContainer>

      {/* 프로필 설정 모달 배치... */}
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
  background-color: #ffffff;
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
  img {
    width: 3.8rem;
  }
`;
const UserNameWrapper = styled.div`
  display: flex;
  gap: 0.3rem;
`;
const UserName = styled.span`
  font-size: 2rem;
  font-weight: 300;
  color: #0f172a;
  line-height: 3px;
  padding-top: 0.2rem;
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
  background-color: transparent;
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
    opacity: 1;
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

const NoticeHeader = styled.div`
  padding: 1.2rem 2rem;
  font-weight: 500;
  font-size: 1.2rem;
  text-align: right;
`;

const Divider = styled.div`
  width: 100%;
  height: 1px;
  background-color: rgba(117, 132, 156, 0.3);
  opacity: 0.3;
  margin: 0;
`;

const NoticeList = styled.div`
  max-height: 20rem; /* 스크롤 기준 높이 */
  overflow-y: auto;
  font-weight: 300;

  &::-webkit-scrollbar {
    width: 0.4rem;
  }
  &::-webkit-scrollbar-thumb {
    background-color: #cbd5e1;
    border-radius: 1rem;
  }
  text-align: left;
`;
const NoticeItem = styled.div`
  padding: 1.5rem 2rem;
  font-size: 1.2rem;
  cursor: pointer;
  border-radius: 0.5rem;
  padding: 0.8rem 0.8rem;
  margin: 0.4rem 0.4rem;

  &:hover {
    background-color: rgba(117, 132, 156, 0.3);
  }

  &:last-child {
    border-bottom: none;
  }
`;

const EmptyMsg = styled.p`
  padding: 4rem 2rem;

  font-weight: 500;
  color: #0f172a;
  text-align: center;
`;

const MainContent = styled.main`
  padding-top: 7rem; /* 헤더 높이(7rem)만큼 본문을 내려줍니다. */
  min-height: calc(100vh - 7rem);
`;
