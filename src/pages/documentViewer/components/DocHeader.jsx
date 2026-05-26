import React, { useState, useRef } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import useOutsideClick from '../../../hooks/useOutsideClick';
import Dropdown from '../../../components/Dropdown';
import ExportModal from '../../../components/ExportModal';
import IconToggle from '../../../assets/btn_toggle_fff.svg';
// import IconHistory from '../../../assets/icon_time.svg';
import BtnPrev from '../../../assets/btn_prev.svg';

const AVATAR_COLORS = ['#1a61c4', '#8b5cf6', '#22c55e', '#f59e0b', '#ef4444'];

function DocHeader({
  isSidebarOpen,
  setIsSidebarOpen,
  docTitle,
  docId,
  onFavorite,
  onDelete,
  isFavorite,
  collaborators,
}) {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isUsersOpen, setIsUsersOpen] = useState(false);
  const usersRef = useRef(null);
  useOutsideClick(usersRef, () => setIsUsersOpen(false));
  const menuRef = useRef(null);
  useOutsideClick(menuRef, () => setIsMenuOpen(false));

  return (
    <>
      <HeaderContainer>
        <HeaderLeft>
          <BackBtn onClick={() => navigate(-1)}>
            <img src={BtnPrev} alt="뒤로가기" />
          </BackBtn>
          <TitleArea ref={menuRef}>
            <DocTitle>{docTitle}</DocTitle>
            <ToggleBtn
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              $isOpen={isMenuOpen}
            >
              <img src={IconToggle} alt="메뉴" />
            </ToggleBtn>
            {isMenuOpen && (
              <Dropdown width="16rem" left="0" top="3.5rem">
                <DropDownItem onClick={() => navigate(-1)}>
                  뒤로가기
                </DropDownItem>
                <DropDownItem onClick={onFavorite}>
                  {isFavorite ? '즐겨찾기 해제' : '즐겨찾기 등록'}
                </DropDownItem>
                <DropDownItem
                  onClick={() => {
                    setIsExportOpen(true);
                    setIsMenuOpen(false);
                  }}
                >
                  내보내기
                </DropDownItem>
                <DropDownItem onClick={onDelete} style={{ color: '#ef4444' }}>
                  문서 삭제
                </DropDownItem>
              </Dropdown>
            )}
          </TitleArea>
        </HeaderLeft>

        <HeaderRight>
          <UsersArea ref={usersRef}>
            <AvatarGroup onClick={() => setIsUsersOpen(!isUsersOpen)}>
              {collaborators?.slice(0, 5).map((u, i) => (
                <Avatar
                  key={u.userId}
                  title={u.userName}
                  $color={AVATAR_COLORS[i % AVATAR_COLORS.length]}
                >
                  {u.userName?.[0] ?? '?'}
                </Avatar>
              ))}
            </AvatarGroup>
            {isUsersOpen && collaborators?.length > 0 && (
              <Dropdown width="16rem" right="0" top="4.5rem">
                {collaborators.map((u, i) => (
                  <UserItem key={u.userId}>
                    <UserAvatar
                      $color={AVATAR_COLORS[i % AVATAR_COLORS.length]}
                    >
                      {u.userName?.[0] ?? '?'}
                    </UserAvatar>
                    <span>{u.userName}</span>
                  </UserItem>
                ))}
              </Dropdown>
            )}
          </UsersArea>
        </HeaderRight>
      </HeaderContainer>

      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        docId={docId}
      />
    </>
  );
}

export default DocHeader;

const HeaderContainer = styled.header`
  width: 100%;
  height: 6rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(47, 61, 85, 0.9);
  box-shadow: 0 2px 10px 0 rgba(0, 0, 0, 0.25);
  position: sticky;
  padding: 0 2rem;
  top: 0;
  z-index: 1000;
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const BackBtn = styled.button`
  background: rgba(47, 61, 85, 1);
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 2px 2px 10px 0 rgba(0, 0, 0, 0.25);
  transition: all 0.2s;
  img {
    width: 1.8rem;
  }
  &:hover {
    scale: 1.05;
  }
`;

const TitleArea = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.2rem;
`;

const DocTitle = styled.h1`
  color: #ffffff;
  font-size: 2rem;
  font-weight: 300;
  margin: 0;
`;

const ToggleBtn = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  img {
    width: 2rem;
    transition: transform 0.2s;
    transform: ${(props) => (props.$isOpen ? 'rotate(180deg)' : 'rotate(0)')};
  }
`;

const DropDownItem = styled.div`
  padding: 0.8rem;
  margin: 0.4rem;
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

const HeaderRight = styled.div`
  display: flex;
  align-items: center;
`;
const UsersArea = styled.div`
  position: relative;
`;

const AvatarGroup = styled.div`
  display: flex;
  flex-direction: row-reverse;
  cursor: pointer;
`;

const UserItem = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.8rem 1rem;
  margin: 0.3rem 0.4rem;
  border-radius: 0.5rem;
  font-size: 1.3rem;
  font-weight: 300;
  color: #0f172a;
  &:hover {
    background: rgba(117, 132, 156, 0.15);
  }
`;

const UserAvatar = styled.div`
  width: 2.4rem;
  height: 2.4rem;
  border-radius: 50%;
  background: ${(props) => props.$color ?? '#1a61c4'};
  color: #fafaf8;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  font-weight: 500;
  flex-shrink: 0;
`;

const Avatar = styled.div`
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  background: ${(props) => props.$color ?? '#1a61c4'};
  color: #fafaf8;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  font-weight: 500;
  border: 2px solid rgba(255, 255, 255, 0.3);
  margin-left: -0.8rem;
  cursor: default;
  title: attr(title);
`;
