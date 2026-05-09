import React, { useRef, useState, useEffect } from 'react';
import styled, { keyframes, css } from 'styled-components';
import { useNavigate, useParams } from 'react-router-dom';
import useOutsideClick from '../../hooks/useOutsideClick';
import Dropdown from '../../components/Dropdown';
import DocumentInfo from '../../components/DocumentInfo';
import ToggleIcon from '../../assets/btn_toggle.svg';
import PlusIcon from '../../assets/icon_plus.svg';
import {
  getDashboardStats,
  getDocuments,
  deleteDocument,
  updateDocument,
  getDocumentDownloadUrl,
} from '../../api/documents';

function Dashboard() {
  const { teamId } = useParams();
  const navigate = useNavigate();

  // ── 상태 ──────────────────────────────────────────────────────
  const [stats, setStats] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [isStatsLoading, setIsStatsLoading] = useState(true);
  const [isDocsLoading, setIsDocsLoading] = useState(true);
                                                                                                                                                                                                                                                                                                                                                                                                                                              
  const [filterStatus, setFilterStatus] = useState('전체');
  const [sortOrder, setSortOrder] = useState('최신순');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);

  const filterRef = useRef(null);
  const sortRef = useRef(null);

  useOutsideClick(filterRef, () => setIsFilterOpen(false));
  useOutsideClick(sortRef, () => setIsSortOpen(false));

  // ── API 호출 ──────────────────────────────────────────────────

  // 대시보드 통계
  useEffect(() => {
    const fetchStats = async () => {
      setIsStatsLoading(true);
      try {
        const res = await getDashboardStats();
        setStats(res);
      } catch (err) {
        console.error('통계 불러오기 실패:', err);
      } finally {
        setIsStatsLoading(false);
      }
    };
    fetchStats();
  }, []);

  // 공유된 문서 목록 (필터/정렬 변경 시 재호출)
  useEffect(() => {
    const fetchDocuments = async () => {
      setIsDocsLoading(true);

      // filterStatus → API params 변환
      const statusMap = {
        전체: undefined,
        검수중: 'reviewing',
        검수완료: 'completed',
      };
      // sortOrder → API params 변환
      const sortMap = {
        최신순: '-created_at',
        오래된순: 'created_at',
        이름순: 'title',
      };

      try {
        const res = await getDocuments({
          status: statusMap[filterStatus],
          ordering: sortMap[sortOrder],
        });
        console.log('docs res:', res); // 응답 구조 확인용 - 확인 후 삭제
        const list = Array.isArray(res)
          ? res
          : Array.isArray(res?.results)
            ? res.results
            : [];
        setDocuments(list);
      } catch (err) {
        console.error('문서 목록 불러오기 실패:', err);
      } finally {
        setIsDocsLoading(false);
      }
    };
    fetchDocuments();
  }, [filterStatus, sortOrder]);

  // ── 핸들러 ────────────────────────────────────────────────────
  const handleDocClick = (doc) => {
    setSelectedDoc(doc);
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

  // ── 통계 값 안전하게 추출 ──────────────────────────────────────
  const percent = stats?.completion_rate ?? stats?.percent ?? 0;
  const total = stats?.total ?? 0;
  const waiting = stats?.waiting ?? 0;
  const processing = stats?.processing ?? 0;
  const completed = stats?.completed ?? 0;

  return (
    <DashboardContainer>
      {/* --- 상단 현황 섹션 --- */}
      <ProgressSection>
        <SectionHeader>
          <Title>대시보드</Title>
          <TeamInfo>
            <span>{stats?.team_name ?? ''}</span>
            <div className="member-avatars" />
          </TeamInfo>
        </SectionHeader>

        <ProgressBox>
          {isStatsLoading ? (
            <ProgressBody>
              <SkeletonCircle />
              <StatsGrid>
                {Array.from({ length: 4 }).map((_, i) => (
                  <StatsItem key={i}>
                    <SkeletonLine width="5rem" height="1.4rem" />
                    <SkeletonLine width="4rem" height="3rem" />
                  </StatsItem>
                ))}
              </StatsGrid>
            </ProgressBody>
          ) : (
            <ProgressBody>
              <ChartWrapper>
                <CircularProgress $percent={percent}>
                  <div className="inner-text">
                    <strong>{percent}%</strong>
                  </div>
                </CircularProgress>
              </ChartWrapper>
              <StatsGrid>
                <StatsItem>
                  <span className="label">문서 수</span>
                  <span className="value bold">{total}</span>
                </StatsItem>
                <StatsItem>
                  <span className="label">검수 대기</span>
                  <span className="value bold">{waiting}</span>
                </StatsItem>
                <StatsItem>
                  <span className="label">검수 중</span>
                  <span className="value bold">{processing}</span>
                </StatsItem>
                <StatsItem>
                  <span className="label">검수 완료</span>
                  <span className="value bold">{completed}</span>
                </StatsItem>
              </StatsGrid>
            </ProgressBody>
          )}
        </ProgressBox>
      </ProgressSection>

      {/* --- 하단 문서 섹션 --- */}
      <DocumentSection>
        <SectionHeader>
          <Title>공유된 문서</Title>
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
                    >
                      {status}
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
                    >
                      {order}
                    </FilterItem>
                  ))}
                </Dropdown>
              )}
            </FilterWrapper>
          </FilterGroup>
        </SectionHeader>

        <DocumentBody>
          <DocumentGrid>
            {/* 새 문서 카드 */}
            <DocumentCard onClick={() => navigate('/new-document')}>
              <NewDocumentCard>
                <img
                  src={PlusIcon}
                  alt="add new document"
                  className="plus-icon"
                />
              </NewDocumentCard>
              <DocInfo>
                <span className="name">새 문서</span>
              </DocInfo>
            </DocumentCard>

            {/* 문서 목록: 로딩 중이면 스켈레톤 */}
            {isDocsLoading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <DocumentCard key={`skeleton-${i}`}>
                    <SkeletonThumbnail />
                    <DocInfo>
                      <SkeletonLine width="80%" height="1.4rem" />
                      <SkeletonLine width="50%" height="1.2rem" />
                    </DocInfo>
                  </DocumentCard>
                ))
              : documents.map((doc) => (
                  <DocumentCard
                    key={doc.id}
                    onClick={() => handleDocClick(doc)}
                  >
                    <DocThumbnail />
                    <DocInfo>
                      <span className="name">{doc.title ?? doc.name}</span>
                      <span className="date">{doc.updated_at ?? doc.date}</span>
                    </DocInfo>
                  </DocumentCard>
                ))}

            {/* 문서 정보 모달 */}
            <DocumentInfo
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              docInfo={selectedDoc ?? {}}
              onOpenDoc={() => navigate(`/viewer/${selectedDoc?.id}`)}
              onDownload={handleDownload}
              onDelete={handleDelete}
              onFavorite={handleFavorite}
              onRename={handleRename}
              onAssignReviewer={() => console.log('검수자 배정')}
            />
          </DocumentGrid>
        </DocumentBody>
      </DocumentSection>
    </DashboardContainer>
  );
}

export default Dashboard;

// ── 애니메이션 ─────────────────────────────────────────────────

const shimmer = keyframes`
  0%   { background-position: -40rem 0; }
  100% { background-position: 40rem 0; }
`;

// ── 스켈레톤 공통 ──────────────────────────────────────────────

const skeletonBase = css`
  background: linear-gradient(
    90deg,
    rgba(117, 132, 156, 0.12) 25%,
    rgba(117, 132, 156, 0.25) 50%,
    rgba(117, 132, 156, 0.12) 75%
  );
  background-size: 80rem 100%;
  animation: ${shimmer} 1.4s infinite linear;
  border-radius: 0.4rem;
`;

const SkeletonLine = styled.div`
  ${skeletonBase}
  width: ${({ width }) => width ?? '100%'};
  height: ${({ height }) => height ?? '1.4rem'};
`;

const SkeletonCircle = styled.div`
  ${skeletonBase}
  width: 20rem;
  height: 20rem;
  border-radius: 50%;
  flex-shrink: 0;
`;

const SkeletonThumbnail = styled.div`
  ${skeletonBase}
  aspect-ratio: 3/4;
  border-radius: 0.2rem;
`;

// ── 레이아웃 스타일 ────────────────────────────────────────────

const DashboardContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 0 2rem 2rem 2rem;
  height: calc(100vh - 13rem);
  background-color: #fff;
  overflow: hidden;
`;

const ProgressSection = styled.section`
  width: 100%;
  max-width: 100.2rem;
  margin-top: 0;
  margin-bottom: 3rem;
  flex-shrink: 0;
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 1.5rem;
  width: 100%;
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

const TeamInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: 2rem;
  font-weight: 300;
  color: #0f172a;
  .member-avatars {
    width: 6rem;
    height: 2.4rem;
    background-color: #e2e8f0;
    border-radius: 2rem;
  }
`;

const ProgressBox = styled.div`
  border-radius: 0.5rem;
  background: rgba(117, 132, 156, 0.03);
  box-shadow: 2px 2px 4px 0 rgba(0, 0, 0, 0.5);
  padding: 3rem;
`;

const ProgressBody = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-width: 60rem;
  gap: 2rem;
`;

const ChartWrapper = styled.div`
  flex-shrink: 0;
`;

const CircularProgress = styled.div`
  width: 20rem;
  height: 20rem;
  border-radius: 50%;
  background: conic-gradient(
    #1a61c4 ${({ $percent }) => ($percent || 0) * 3.6}deg,
    rgba(47, 61, 85, 0.15) 0deg
  );
  box-shadow: 4px 4px 4px rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  &::after {
    content: '';
    position: absolute;
    width: 17rem;
    height: 17rem;
    background: #dcdfe3;
    border-radius: 50%;
    box-shadow: 4px 4px 4px rgba(0, 0, 0, 0.3);
  }
  .inner-text {
    font-family: 'Gmarket Sans';
    font-size: 3.5rem;
    font-weight: 700;
    position: relative;
    z-index: 1;
    color: #64748b;
    strong {
      color: #1e293b;
      font-weight: 700;
    }
  }
`;

const StatsGrid = styled.div`
  display: flex;
  gap: 6rem;
`;

const StatsItem = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.2rem;
  .label {
    font-size: 1.5rem;
    color: #64748b;
  }
  .value {
    font-size: 3rem;
    color: #1e293b;
  }
  .bold {
    font-weight: 700;
    font-size: 3.6rem;
  }
`;

const DocumentSection = styled.section`
  width: 100%;
  max-width: 100.2rem;
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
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
  text-align: left;
  font-weight: 300;
  cursor: pointer;
  border-radius: 0.5rem;
  transition: background-color 0.2s ease;
  &:hover {
    background-color: rgba(117, 132, 156, 0.3);
  }
`;

const DocumentBody = styled.div`
  width: 100%;
  flex: 1;
  border-radius: 0.5rem;
  background: rgba(117, 132, 156, 0.03);
  box-shadow: 2px 2px 4px 0 rgba(0, 0, 0, 0.5);
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const DocumentGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(13.5rem, 1fr));
  gap: 3.5rem;
  overflow-y: auto;
  padding: 3rem;
  height: 100%;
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
  box-shadow: 4px 4px 4px 0 rgba(0, 0, 0, 0.5);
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
  box-shadow: 4px 4px 4px 0 rgba(0, 0, 0, 0.5);
  .plus-icon {
    width: 3.2rem;
    opacity: 0.5;
    transition:
      opacity 0.2s,
      transform 0.2s;
  }
  &:hover .plus-icon {
    opacity: 1;
    transform: scale(1.1);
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
