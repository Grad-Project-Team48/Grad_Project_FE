import React, { useRef, useState, forwardRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import styled from 'styled-components';
import useOutsideClick from '../hooks/useOutsideClick';
import Dropdown from './Dropdown';
import TeamIcon from '../assets/icon_user_profile.svg';
import SearchIcon from '../assets/icon_search.svg';
import SidebarIcon from '../assets/icon_sidebar.svg';
import PlusIcon from '../assets/icon_plus.svg';
import ToggleIcon from '../assets/btn_toggle.svg';
import TeamSpaceModal from './TeamSpaceModal';
import { setOrganization } from '../redux/slices/authSlice';
import { getMyOrganizations, switchOrganization, createOrganization } from '../api/organization';

const Sidebar = forwardRef(({ isOpen, setIsOpen }, ref) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const teamSectionRef = useRef(null);

  const activeOrg = useSelector((state) => state.auth.organization);
  const [teams, setTeams] = useState([]);
  const [isTeamOpen, setIsTeamOpen] = useState(false);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);

  const fetchTeams = async () => {
    try {
      const res = await getMyOrganizations();
      setTeams(res.data || []);
    } catch (err) {
      console.error('팀 목록 로드 실패: ', err);
    }
  };

  useEffect(() => { fetchTeams(); }, []);

  useOutsideClick(teamSectionRef, () => setIsTeamOpen(false));

  const handleTeamClick = async (team) => {
    setIsTeamOpen(false);
    try {
      await switchOrganization(team.id);
      dispatch(setOrganization(team));
    } catch {
      alert('팀 전환에 실패했습니다.');
    }
  };

  const handleCreateTeam = async (name) => {
    try {
      await createOrganization(name);
      await fetchTeams();
    } catch {
      alert('팀 생성에 실패했습니다.');
    }
  };

  return (
    <>
      <SidebarContainer $isOpen={isOpen} ref={ref}>
        <SearchWrapper>
          <input type="text" />
          <img src={SearchIcon} alt="search" />
        </SearchWrapper>

        <MenuSection>
          <MenuItem onClick={() => navigate('/new-document')}>
            <img src={PlusIcon} alt="new document" className="menu-icon plus" />
            <span>새 문서</span>
          </MenuItem>
          <MenuItem onClick={() => navigate('/recent')}><span>최근 항목</span></MenuItem>
          <MenuItem onClick={() => navigate('/reviews')}><span>내 검수 목록</span></MenuItem>
          <MenuItem onClick={() => navigate('/favorites')}><span>즐겨찾기</span></MenuItem>
          <MenuItem onClick={() => navigate('/trashed')}><span>휴지통</span></MenuItem>
        </MenuSection>

        <Divider />

        <TeamSection ref={teamSectionRef}>
          <TeamHeader onClick={() => setIsTeamOpen(!isTeamOpen)}>
            <div className="team-info">
              <img src={TeamIcon} alt="team" className="team-profile" />
              <span>{activeOrg?.name ?? '팀스페이스'}</span>
            </div>
            <ToggleBtn src={ToggleIcon} $isOpen={isTeamOpen} alt="teamspace toggle" />
            {isTeamOpen && (
              <Dropdown width="26rem" left="1.5rem" top="4.5rem">
                {teams.map((team) => (
                  <DropdownItem
                    key={team.id}
                    $isSelected={activeOrg?.id === team.id}
                    onClick={(e) => { e.stopPropagation(); handleTeamClick(team); }}
                  >
                    <span>{team.name}</span>
                    {/* {team.is_personal && <Tag>나의 워크스페이스</Tag>} */}
                  </DropdownItem>
                ))}
                <DropdownItem
                  onClick={(e) => { e.stopPropagation(); setIsTeamModalOpen(true); setIsTeamOpen(false); }}
                >
                  <img src={PlusIcon} alt="+" style={{ width: '1.2rem', marginRight: '0.8rem' }} />
                  <span style={{ textAlign: 'left', flex: 'none' }}>새로 만들기</span>
                </DropdownItem>
              </Dropdown>
            )}
          </TeamHeader>
          <TeamMenuItem onClick={() => navigate(`/dashboard/${activeOrg?.id}`)}>대시보드</TeamMenuItem>
          <TeamMenuItem onClick={() => navigate(`/team/${activeOrg?.id}/manage`)}>관리</TeamMenuItem>
        </TeamSection>

        <Divider />

        <BookmarkBtn onClick={() => setIsOpen(!isOpen)}>
          <img src={SidebarIcon} alt="sidebar" />
        </BookmarkBtn>
      </SidebarContainer>

      <TeamSpaceModal
        isOpen={isTeamModalOpen}
        onClose={() => setIsTeamModalOpen(false)}
        onCreateTeam={handleCreateTeam}
      />
    </>
  );
});

export default Sidebar;

const SidebarContainer = styled.aside`
  width: 32rem;
  height: 100vh;
  background: #fff;
  box-shadow: 5px 0 10px 0 rgba(0, 0, 0, 0.25);
  position: fixed;
  top: 4.5rem;
  left: ${(props) => (props.$isOpen ? '0' : '-32rem')};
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
  img { width: 3rem; }
  &:hover { filter: brightness(0.9); }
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
  img { width: 1.6rem; height: auto; flex-shrink: 0; }
  span { flex: 1; text-align: right; }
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
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.25));
`;

const DropdownItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  margin: 0.5rem;
  font-size: 1.6rem;
  color: #0f172a;
  cursor: pointer;
  border-radius: 0.5rem;
  transition: all 0.2s ease;
  background-color: ${(props) => props.$isSelected ? 'rgba(26, 97, 196, 0.15)' : 'transparent'};
  img { width: 1.6rem; height: auto; flex-shrink: 0; }
  span { flex: 1; text-align: right; }
  &:hover {
    background-color: rgba(26, 97, 196, 0.3);
    box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.25);
  }
`;

const TeamSection = styled.div`
  position: relative;
  .team-info { display: flex; align-items: center; gap: 0.2rem; }
`;

const TeamHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  font-size: 1.7rem;
  cursor: pointer;
  .team-profile { width: 2.4rem; }
`;

const ToggleBtn = styled.img`
  width: 1.5rem;
  transition: transform 0.2s;
  transform: ${(props) => (props.$isOpen ? 'rotate(180deg)' : 'rotate(0)')};
`;

const TeamMenuItem = styled(MenuItem)`
  text-align: right;
  margin: 0.2rem;
  &.active { background-color: #cbd5e1; }
`;

const Tag = styled.span`
  font-size: 1rem;
  padding: 0.2rem 0.5rem;
  border-radius: 10rem;
  background: rgba(26, 97, 196, 0.1);
  color: #1a61c4;
  flex-shrink: 0;
`;