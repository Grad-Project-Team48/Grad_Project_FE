import React, { useRef, useState } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import useOutsideClick from '../../hooks/useOutsideClick';
import Dropdown from '../../components/Dropdown';
import ToggleIcon from '../../assets/btn_toggle.svg';
import PlusIcon from '../../assets/icon_plus.svg';
import DocumentInfo from '../../components/DocumentInfo';

function RecentDocument() {
  const navigate = useNavigate();

  // 임시 데이터 (시안에 맞춰 date 대신 team 표시)
  const documents = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    name: '문서이름',
    team: '팀 01',
    date: '2026.03.30',
  }));

  const [filterStatus, setFilterStatus] = useState('전체');
  const [filterTeam, setFilterTeam] = useState('모든 문서'); // 팀 필터 상태 추가
  const [sortOrder, setSortOrder] = useState('최신순');

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isTeamOpen, setIsTeamOpen] = useState(false); // 팀 필터 열림 상태 추가
  const [isSortOpen, setIsSortOpen] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);

  // 1. Ref를 각각 독립적으로 선언 (렌더링 에러 해결 핵심)
  const filterRef = useRef(null);
  const teamRef = useRef(null);
  const sortRef = useRef(null);

  useOutsideClick(filterRef, () => setIsFilterOpen(false));
  useOutsideClick(teamRef, () => setIsTeamOpen(false));
  useOutsideClick(sortRef, () => setIsSortOpen(false));

  const handleDocClick = (doc) => {
    setSelectedDoc({
      ...doc,
      owner: '류다형',
      updateDate: '2026.03.31',
      progress: 40,
    });
    setIsModalOpen(true);
  };

  return (
    <DocListContainer>
      <SectionHeader>
        <Title>최근항목</Title>
        <FilterGroup>
          {/* 상태 필터 */}
          <FilterWrapper ref={filterRef}>
            <FilterBtn onClick={() => setIsFilterOpen(!isFilterOpen)}>
              <span>{filterStatus}</span>
              <img
                src={ToggleIcon}
                alt="toggle"
                className={isFilterOpen ? 'active' : ''}
              />
            </FilterBtn>
            {isFilterOpen && (
              <Dropdown width="12rem" right="0" top="4rem">
                {['전체', '검수중', '검수완료'].map((status) => (
                  <FilterItem
                    key={status}
                    onClick={() => {
                      setFilterStatus(status);
                      setIsFilterOpen(false);
                    }}
                    style={{
                      textAlign: 'left',
                      flex: 'none',
                      fontWeight: '300',
                    }}
                  >
                    {status}
                  </FilterItem>
                ))}
              </Dropdown>
            )}
          </FilterWrapper>

          {/* 팀 필터 (teamRef 사용) */}
          <FilterWrapper ref={teamRef}>
            <FilterBtn onClick={() => setIsTeamOpen(!isTeamOpen)}>
              <span>{filterTeam}</span>
              <img
                src={ToggleIcon}
                alt="toggle"
                className={isTeamOpen ? 'active' : ''}
              />
            </FilterBtn>
            {isTeamOpen && (
              <Dropdown width="12rem" right="0" top="4rem">
                {['모든 문서', '팀 01', '팀 02'].map((team) => (
                  <FilterItem
                    key={team}
                    onClick={() => {
                      setFilterTeam(team);
                      setIsTeamOpen(false);
                    }}
                    style={{
                      textAlign: 'left',
                      flex: 'none',
                      fontWeight: '300',
                    }}
                  >
                    {team}
                  </FilterItem>
                ))}
              </Dropdown>
            )}
          </FilterWrapper>

          {/* 정렬 필터 */}
          <FilterWrapper ref={sortRef}>
            <FilterBtn onClick={() => setIsSortOpen(!isSortOpen)}>
              <span>{sortOrder}</span>
              <img
                src={ToggleIcon}
                alt="sort toggle"
                className={isSortOpen ? 'active' : ''}
              />
            </FilterBtn>
            {isSortOpen && (
              <Dropdown width="12rem" right="0" top="4rem">
                {['이름순', '최신순', '오래된순'].map((order) => (
                  <FilterItem
                    key={order}
                    onClick={() => {
                      setSortOrder(order);
                      setIsSortOpen(false);
                    }}
                    style={{
                      textAlign: 'left',
                      flex: 'none',
                      fontWeight: '300',
                    }}
                  >
                    {order}
                  </FilterItem>
                ))}
              </Dropdown>
            )}
          </FilterWrapper>
        </FilterGroup>
      </SectionHeader>

      <DocumentGrid>
        <DocumentCard onClick={() => navigate('/new-document')}>
          <NewDocumentCard>
            <img src={PlusIcon} alt="add new document" className="plus-icon" />
          </NewDocumentCard>
          <DocInfo>
            <span className="name">새 문서</span>
          </DocInfo>
        </DocumentCard>

        {documents.map((doc) => (
          <DocumentCard key={doc.id} onClick={() => handleDocClick(doc)}>
            <DocThumbnail />
            <DocInfo>
              <span className="name">{doc.name}</span>
              <span className="date">{doc.team}</span>{' '}
              {/* 시안대로 팀이름 표시 */}
            </DocInfo>
          </DocumentCard>
        ))}

        {/* 모달 데이터 예외처리 */}
        <DocumentInfo
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          docInfo={selectedDoc || {}}
          onOpenDoc={() => navigate(`/editor/${selectedDoc?.id}`)}
          onDownload={() => console.log('다운로드 실행')}
        />
      </DocumentGrid>
    </DocListContainer>
  );
}

export default RecentDocument;

// --- 스타일 정의 (기존 대시보드 스타일 유지) ---

const DocListContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 0 2rem 2rem 2rem;
  height: calc(100vh - 13rem);
  background-color: #fff;
  overflow: hidden;
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 1.5rem;
  width: 100%;
  max-width: 100.2rem; /* 대시보드와 정렬 맞춤 */
  flex-wrap: wrap;
  gap: 1rem;
`;

const Title = styled.h2`
  color: #0f172a;
  font-size: 2rem;
  font-weight: 300;
  margin: 0;
  white-space: nowrap;
`;

const FilterGroup = styled.div`
  display: flex;
  gap: 1.3rem;
`;

const FilterWrapper = styled.div`
  position: relative;
`;

const FilterBtn = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.3rem;
  padding: 0.8rem 1rem;
  background-color: #75849c4d; /* 주신 색상 유지 */
  border-radius: 0.5rem;
  cursor: pointer;
  font-size: 1.3rem;
  font-weight: 300;
  color: #0f172a;
  min-width: 12rem;
  img {
    width: 1rem;
    transition: transform 0.2s;
    &.active {
      transform: rotate(180deg);
    }
  }
`;

const FilterItem = styled.div`
  padding: 1rem;
  font-size: 1.3rem;
  color: #0f172a;
  text-align: center;
  cursor: pointer;
  &:hover {
    background-color: #f1f5f9;
  }
`;

const DocumentGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(13.5rem, 1fr));
  gap: 3.5rem;
  overflow-y: auto;
  padding: 3rem;
  width: 100%;
  max-width: 100.2rem;
  height: 100%;
  background: rgba(117, 132, 156, 0.03); /* 주신 배경색 유지 */
  box-shadow: 2px 2px 4px 0 rgba(0, 0, 0, 0.5); /* 주신 그림자 유지 */
  border-radius: 0.5rem;

  &::-webkit-scrollbar {
    width: 0.6rem;
    background: rgba(117, 132, 156, 0.2);
    box-shadow: 2px 2px 4px 0 rgba(0, 0, 0, 0.5);
  }
  &::-webkit-scrollbar-thumb {
    border-radius: 100rem;
    background: rgba(117, 132, 156, 0.5);
  }
`;

const DocumentCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  cursor: pointer;
`;

const DocThumbnail = styled.div`
  aspect-ratio: 3/4;
  background: rgba(117, 132, 156, 0.1);
  box-shadow: 4px 4px 4px 0 rgba(0, 0, 0, 0.5); /* 주신 그림자 유지 */
  transition: transform 0.2s;
  &:hover {
    transform: translateY(-4px);
  }
`;

const NewDocumentCard = styled(DocThumbnail)`
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(117, 132, 156, 0.35);
  .plus-icon {
    width: 3.2rem;
    opacity: 0.5;
  }
`;

const DocInfo = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  text-align: right;
  gap: 0.4rem;
  font-weight: 300;
  .name {
    font-size: 1.6rem;
    color: #0f172a;
  }
  .date {
    font-size: 1.2rem;
    color: #94a3b8;
  }
`;
