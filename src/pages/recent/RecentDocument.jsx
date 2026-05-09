import React, { useRef, useState, useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import useOutsideClick from '../../hooks/useOutsideClick';
import Dropdown from '../../components/Dropdown';
import ToggleIcon from '../../assets/btn_toggle.svg';
import PlusIcon from '../../assets/icon_plus.svg';
import DocumentInfo from '../../components/DocumentInfo';
import {
  getRecentDocuments,
  deleteDocument,
  updateDocument,
  getDocumentDownloadUrl,
} from '../../api/documents';

function RecentDocument() {
  const navigate = useNavigate();

  // api 연결
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        const data = await getRecentDocuments();
        setDocuments(data.data ?? []);
      } catch (error) {
        console.error('데이터를 불러오는데 실패했습니다.', error);
        setDocuments([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRecent();
  }, []);

  // 상태관리
  // 필터, 소속, 순서 관리
  const [filterStatus, setFilterStatus] = useState('전체');
  const [filterTeam, setFilterTeam] = useState('모든 문서');
  const [sortOrder, setSortOrder] = useState('최신순');

  // 필터, 소속, 순서 드롭다운 열림 여부 관리
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isTeamOpen, setIsTeamOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);

  // 문서 상세정보 모달 열림 여부
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);

  // 드롭다운 닫기(다른 곳 눌렀을 때)
  const filterRef = useRef(null);
  const teamRef = useRef(null);
  const sortRef = useRef(null);

  useOutsideClick(filterRef, () => setIsFilterOpen(false));
  useOutsideClick(teamRef, () => setIsTeamOpen(false));
  useOutsideClick(sortRef, () => setIsSortOpen(false));

  const handleDocClick = (doc) => {
    setSelectedDoc({
      ...doc,
      owner: doc.owner ?? '알 수 없음',
      updateDate: doc.updated_at ?? doc.date,
      progress: doc.progress ?? 0,
    });
    setIsModalOpen(true);
  };

  const handleRename = (docId, newTitle) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, title: newTitle } : d)),
    );
    setSelectedDoc((prev) => ({ ...prev, title: newTitle }));
  };

  const handleDelete = async () => {
    if (!window.confirm('문서를 휴지통으로 이동하시겠습니까?')) return;
    try {
      await deleteDocument(selectedDoc.id);
      setDocuments((prev) => prev.filter((d) => d.id !== selectedDoc.id));
      setIsModalOpen(false);
    } catch (err) {
      alert('삭제에 실패했습니다.');
    }
  };

  const handleFavorite = async () => {
    try {
      const newStatus = !selectedDoc.is_favorite;
      await updateDocument(selectedDoc.id, { is_favorite: newStatus });
      setSelectedDoc({ ...selectedDoc, is_favorite: newStatus });
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === selectedDoc.id ? { ...d, is_favorite: newStatus } : d,
        ),
      );
    } catch (err) {
      alert('즐겨찾기 변경에 실패했습니다.');
    }
  };

  const handleDownload = async () => {
    try {
      const res = await getDocumentDownloadUrl(selectedDoc.id);
      window.open(res.data.url, '_blank');
    } catch (err) {
      alert('다운로드에 실패했습니다.');
    }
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
        {isLoading && (
          <span style={{ fontSize: '1.4rem', color: '#94a3b8' }}>
            불러오는 중...
          </span>
        )}
        {!isLoading &&
          documents.map((doc) => (
            <DocumentCard key={doc.id} onClick={() => handleDocClick(doc)}>
              <DocThumbnail $imgUrl={doc.thumbnail_url}>
                {!doc.thumbnail_url && <div className="no-image" />}
              </DocThumbnail>
              <DocInfo>
                <span className="name">{doc.name ?? doc.title}</span>
                <span className="date">{doc.team ?? doc.team_name}</span>
              </DocInfo>
            </DocumentCard>
          ))}
      </DocumentGrid>
      {/* 모달 데이터 예외처리 */}
      <DocumentInfo
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        docInfo={selectedDoc || {}}
        onOpenDoc={() => navigate(`/viewer/${selectedDoc?.id}`)}
        onDownload={handleDownload}
        onDelete={handleDelete}
        onFavorite={handleFavorite}
        onRename={handleRename}
        onAssignReviewer={() => console.log('검수자 배정')}
        
      />
    </DocListContainer>
  );
}

export default RecentDocument;

// --- 스타일 정의 ---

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
  cursor: pointer;
  border-radius: 0.5rem;
  transition: background-color 0.2s ease;
  background-color: transparent;
  &:hover {
    background-color: rgba(117, 132, 156, 0.3);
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
  background: rgba(117, 132, 156, 0.03);
  box-shadow: 2px 2px 4px 0 rgba(0, 0, 0, 0.5);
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
  background-image: ${(props) =>
    props.$imgUrl ? `url(${props.$imgUrl})` : 'none'};
  background-size: cover;
  background-position: center;

  box-shadow: 4px 4px 4px 0 rgba(0, 0, 0, 0.5);
  transition: transform 0.2s;

  &:hover {
    transform: translateY(-4px);
  }

  .no-image {
    width: 100%;
    height: 100%;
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
