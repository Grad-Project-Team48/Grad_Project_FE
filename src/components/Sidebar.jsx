import React, { useRef, useState, forwardRef } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import useOutsideClick from '../hooks/useOutsideClick';
import Dropdown from './Dropdown';
import TeamIcon from '../assets/icon_user_profile.svg';
import SearchIcon from '../assets/icon_search.svg';
import SidebarIcon from '../assets/icon_sidebar.svg';
import PlusIcon from '../assets/icon_plus.svg';
import ToggleIcon from '../assets/btn_toggle.svg';
import TeamSpaceModal from './TeamSpaceModal';

// 임시 팀 데이터
const MOCK_TEAMS = [
  { id: 'personal', name: '나의 워크스페이스' },
  { id: '1', name: '팀 01' },
  { id: '2', name: '팀 02' },
];

const Sidebar = forwardRef(({ isOpen, setIsOpen }, ref) => {
  const navigate = useNavigate();
  const teamSectionRef = useRef(null);

  const [selectedTeam, setSelectedTeam] = useState(MOCK_TEAMS[0]);
  const [isTeamOpen, setIsTeamOpen] = useState(false);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);

  // 팀스페이스 생성 / 가입 로직 추가
  const handleCreateTeam = (name) => {
    console.log(`${name}의 팀스페이스 생성`);
    // 팀스페이스 생성 api 추가
  };

  // const handleJoinTeam = (code) => {
  //   console.log(`${code} 코드로 가입`);
  //   // 팀스페이스 가입 api 추가
  // };

  useOutsideClick(teamSectionRef, () => setIsTeamOpen(false));

  const handleTeamClick = (team) => {
    setSelectedTeam(team);
    setIsTeamOpen(false);
    navigate(`/dashboard/${team.id}`);
  };

  return (
    <>
      {/* 사이드바 본체 */}
      <SidebarContainer $isOpen={isOpen} ref={ref}>
        {/* 검색 영역 */}
        <SearchWrapper>
          <input type="text" />
          <img src={SearchIcon} alt="search" />
        </SearchWrapper>

        {/* 상단 메뉴 */}
        <MenuSection>
          <MenuItem onClick={() => navigate('/new-document')}>
            <img src={PlusIcon} alt="new document" className="menu-icon plus" />
            <span>새 문서</span>
          </MenuItem>
          <MenuItem onClick={() => navigate('/recent')}>
            <span>최근 항목</span>
          </MenuItem>
          <MenuItem onClick={() => navigate('/reviews')}>
            <span>내 검수 목록</span>
          </MenuItem>
          <MenuItem onClick={() => navigate('/')}>
            <span>즐겨찾기</span>
          </MenuItem>
          <MenuItem onClick={() => navigate('/trashed')}>
            <span>휴지통</span>
          </MenuItem>
        </MenuSection>

        <Divider />

        {/* 팀 스페이스 섹션 */}
        <TeamSection ref={teamSectionRef}>
          <TeamHeader onClick={() => setIsTeamOpen(!isTeamOpen)}>
            <div className="team-info">
              <img src={TeamIcon} alt="team" className="team-profile" />
              <span>{selectedTeam ? selectedTeam.name : '팀스페이스'}</span>
            </div>
            <ToggleBtn
              src={ToggleIcon}
              $isOpen={isTeamOpen}
              alt="teamspace toggle"
            />
            {isTeamOpen && (
              <Dropdown width="26rem" left="1.5rem" top="4.5rem">
                {MOCK_TEAMS.map((team) => (
                  <DropdownItem
                    key={team.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTeamClick(team);
                    }}
                  >
                    <span>{team.name}</span>
                  </DropdownItem>
                ))}
                <DropdownItem
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsTeamModalOpen(true);
                    setIsTeamOpen(false);
                  }}
                >
                  <img
                    src={PlusIcon}
                    alt="+"
                    style={{ width: '1.2rem', marginRight: '0.8rem' }}
                  />
                  <span style={{ textAlign: 'left', flex: 'none' }}>
                    새로 만들기
                  </span>
                </DropdownItem>
              </Dropdown>
            )}
          </TeamHeader>
          <TeamMenuItem
            onClick={() => navigate(`/dashboard/${selectedTeam.id}`)}
          >
            대시보드
          </TeamMenuItem>
          <TeamMenuItem>관리</TeamMenuItem>
        </TeamSection>

        <Divider />

        <BookmarkBtn onClick={() => setIsOpen(!isOpen)} $isOpen={isOpen}>
          <img src={SidebarIcon} alt="sidebar" />
        </BookmarkBtn>
      </SidebarContainer>
      <TeamSpaceModal
        isOpen={isTeamModalOpen}
        onClose={() => setIsTeamModalOpen(false)}
        onCreateTeam={handleCreateTeam}
        // onJoinTeam={handleJoinTeam}
      />
    </>
  );
});
export default Sidebar;

// --- 스타일 정의 ---

const SidebarContainer = styled.aside`
  width: 32rem;
  height: calc(100vh);
  background: #fff;
  box-shadow: 5px 0 10px 0 rgba(0, 0, 0, 0.25);
  position: fixed;
  top: 4.5rem;
  left: ${(props) => (props.$isOpen ? '0' : '-32rem')}; /* 접기 로직 */
  transition: left 0.3s ease-in-out;
  padding: 2rem 1rem;
  z-index: 999;
  display: flex;
  flex-direction: column;
  font-weight: 300;
  color: #0f172a;
`;

const BookmarkBtn = styled.button`
  position: absolute;
  top: 1.9rem;
  right: -4rem;

  width: 4rem;
  height: 4rem;
  background: #75849c4d;
  box-shadow: 2px 2px 4px 0 rgba(0, 0, 0, 0.5);
  border-radius: 0 0.5rem 0.5rem 0;

  padding: 0;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;

  img {
    width: 3rem;
  }

  &:hover {
    filter: brightness(0.9);
  }
`;

const SearchWrapper = styled.div`
  position: relative;
  margin-bottom: 1.5rem;
  input {
    width: 100%;
    height: 4rem;
    opacity: 0.5;
    box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.25);
    padding: 0.8rem 3.5rem 0.8rem 1rem;
    border: 1px solid #2f3d55;
    border-radius: 0.5rem;
    font-size: 1.6rem;
  }
  img {
    position: absolute;
    right: 1rem;
    top: 50%;
    transform: translateY(-50%);
    width: 1.8rem;
  }
`;

const MenuSection = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
`;
const MenuItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  margin: 0.2rem;
  font-size: 1.6rem;
  color: #0f172a;
  cursor: pointer;
  border-radius: 0.5rem;
  transition: all 0.2s ease;

  img {
    width: 1.6rem;
    height: auto;
    flex-shrink: 0;
  }

  span {
    flex: 1;
    text-align: right;
  }

  &:hover {
    background-color: #75849c4d;
    box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.25);
  }
`;

const Divider = styled.div`
  width: 100%;
  height: 1px;
  background-color: #0f172a99;
  margin: 1rem 0;
  width: 100%;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.25));
`;

const DropdownItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  margin: 0.5rem 0.5rem;
  font-size: 1.6rem;
  color: #0f172a;
  cursor: pointer;
  border-radius: 0.5rem;
  transition: all 0.2s ease;
  background-color: ${(props) =>
    props.$isSelected ? 'rgba(26, 97, 196, 0.15)' : 'transparent'};

  img {
    width: 1.6rem;
    height: auto;
    flex-shrink: 0;
  }

  span {
    flex: 1;
    text-align: right;
  }

  &:hover {
    background-color: rgba(26, 97, 196, 0.3);
    box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.25);
  }
`;
const TeamSection = styled.div`
  position: relative;
  .team-info {
    display: flex;
    align-items: center;
    gap: 0.2rem;
  }
`;

const TeamHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  font-size: 1.7rem;
  cursor: pointer;

  .team-profile {
    width: 2.4rem;
  }
`;

const ToggleBtn = styled.img`
  width: 1.5rem;
  right: 1rem;
  transition: transform 0.2s;
  transform: ${(props) => (props.$isOpen ? 'rotate(180deg)' : 'rotate(0)')};
`;

const TeamMenuItem = styled(MenuItem)`
  text-align: right;
  margin: 0.2rem;
  &.active {
    background-color: #cbd5e1;
  }
`;
