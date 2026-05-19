import React, { useRef, useState, useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import useOutsideClick from '../../hooks/useOutsideClick';
import Dropdown from '../../components/Dropdown';
import DocumentInfo from '../../components/documents/DocumentInfo';
import DocumentCard from '../../components/documents/DocumentCard';
import DocumentGrid from '../../components/documents/DocumentGrid';
import { useDocActions } from '../../hooks/useDocActions';
import ToggleIcon from '../../assets/btn_toggle.svg';
import PlusIcon from '../../assets/icon_plus.svg';
import { getRecentDocuments } from '../../api/documents';

function RecentDocument() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [allDocuments, setAllDocuments] = useState([]);
  const [filterStatus, setFilterStatus] = useState('전체');
  const [filterTeam, setFilterTeam] = useState('모든 문서');
  const [sortOrder, setSortOrder] = useState('최신순');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isTeamOpen, setIsTeamOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [teams, setTeams] = useState([]);

  const filterRef = useRef(null);
  const teamRef = useRef(null);
  const sortRef = useRef(null);

  useOutsideClick(filterRef, () => setIsFilterOpen(false));
  useOutsideClick(teamRef, () => setIsTeamOpen(false));
  useOutsideClick(sortRef, () => setIsSortOpen(false));

  const {
    documents,
    setDocuments,
    selectedDoc,
    isModalOpen,
    setIsModalOpen,
    handleDocClick,
    handleRename,
    handleDelete,
    handleFavorite,
    handleDownload,
  } = useDocActions();

  // 최초 데이터 로드
  useEffect(() => {
    const fetch = async () => {
      setIsLoading(true);
      try {
        const res = await getRecentDocuments();
        const data = res.data ?? [];
        setAllDocuments(data);
        // 팀 목록 추출
        const uniqueTeams = [
          ...new Set(data.map((d) => d.organization_name).filter(Boolean)),
        ];
        setTeams(uniqueTeams);
      } catch {
        setAllDocuments([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetch();
  }, []);

  // 필터/정렬 적용
  useEffect(() => {
    let filtered = [...allDocuments];

    // 상태 필터
    if (filterStatus === '검수 대기')
      filtered = filtered.filter((d) =>
        ['pending', 'detecting', 'detected'].includes(d.status),
      );
    else if (filterStatus === '검수중')
      filtered = filtered.filter((d) => d.status === 'reviewing');
    else if (filterStatus === '검수완료')
      filtered = filtered.filter((d) => d.status === 'approved');
    // 팀 필터
    if (filterTeam !== '모든 문서')
      filtered = filtered.filter((d) => d.organization_name === filterTeam);

    // 정렬
    if (sortOrder === '최신순')
      filtered.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
    else if (sortOrder === '오래된순')
      filtered.sort((a, b) => new Date(a.updated_at) - new Date(b.updated_at));
    else if (sortOrder === '이름순')
      filtered.sort((a, b) => a.title.localeCompare(b.title));

    setDocuments(filtered);
  }, [allDocuments, filterStatus, filterTeam, sortOrder]);

  return (
    <DocListContainer>
      <SectionHeader>
        <Title>최근항목</Title>
        <FilterGroup>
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
                {['전체', '검수대기', '검수중', '검수완료'].map((s) => (
                  <FilterItem
                    key={s}
                    onClick={() => {
                      setFilterStatus(s);
                      setIsFilterOpen(false);
                    }}
                  >
                    {s}
                  </FilterItem>
                ))}
              </Dropdown>
            )}
          </FilterWrapper>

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
                {['모든 문서', ...teams].map((t) => (
                  <FilterItem
                    key={t}
                    onClick={() => {
                      setFilterTeam(t);
                      setIsTeamOpen(false);
                    }}
                  >
                    {t}
                  </FilterItem>
                ))}
              </Dropdown>
            )}
          </FilterWrapper>

          <FilterWrapper ref={sortRef}>
            <FilterBtn onClick={() => setIsSortOpen(!isSortOpen)}>
              <span>{sortOrder}</span>
              <img
                src={ToggleIcon}
                alt="toggle"
                className={isSortOpen ? 'active' : ''}
              />
            </FilterBtn>
            {isSortOpen && (
              <Dropdown width="12rem" right="0" top="4rem">
                {['이름순', '최신순', '오래된순'].map((o) => (
                  <FilterItem
                    key={o}
                    onClick={() => {
                      setSortOrder(o);
                      setIsSortOpen(false);
                    }}
                  >
                    {o}
                  </FilterItem>
                ))}
              </Dropdown>
            )}
          </FilterWrapper>
        </FilterGroup>
      </SectionHeader>

      <DocumentGrid>
        {isLoading && <StatusMsg>불러오는 중...</StatusMsg>}
        {!isLoading && documents.length === 0 && (
          <StatusMsg>문서가 없습니다.</StatusMsg>
        )}
        {!isLoading &&
          documents.map((doc) => (
            <DocumentCard
              key={doc.id}
              doc={doc}
              onClick={() => handleDocClick(doc)}
              subText={doc.organization_name}
            />
          ))}
      </DocumentGrid>

      <DocumentInfo
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        docInfo={selectedDoc || {}}
        onOpenDoc={() => navigate(`/viewer/${selectedDoc?.id}`)}
        onDownload={handleDownload}
        onDelete={handleDelete}
        onFavorite={handleFavorite}
        onRename={handleRename}
      />
    </DocListContainer>
  );
}

export default RecentDocument;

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
  max-width: 100.2rem;
  flex-wrap: wrap;
  gap: 1rem;
`;

const Title = styled.h2`
  color: #0f172a;
  font-size: 2rem;
  font-weight: 300;
  margin: 0;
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
  background-color: #75849c4d;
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
  font-weight: 300;
  cursor: pointer;
  border-radius: 0.5rem;
  transition: background-color 0.2s;
  &:hover {
    background-color: rgba(117, 132, 156, 0.3);
  }
`;

const StatusMsg = styled.span`
  grid-column: 1 / -1;
  text-align: center;
  margin-top: 10rem;
  font-size: 2rem;
  font-weight: 300;
  color: #94a3b8;
`;
