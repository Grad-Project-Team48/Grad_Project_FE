import React, { useRef, useState, useEffect } from 'react';
import styled, { keyframes, css } from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import useOutsideClick from '../../hooks/useOutsideClick';
import Dropdown from '../../components/Dropdown';
import DocumentInfo from '../../components/documents/DocumentInfo';
import DocumentCard from '../../components/documents/DocumentCard';
import DocumentGrid from '../../components/documents/DocumentGrid';
import { useDocActions } from '../../hooks/useDocActions';
import ToggleIcon from '../../assets/btn_toggle.svg';
import PlusIcon from '../../assets/icon_plus.svg';
import { useDialog } from '../../context/DialogContext';
import {
  getDashboardStats,
  getDocuments,
  getDocument,
} from '../../api/documents';
import { getOrgMembers } from '../../api/organization';

const STATUS_MAP = {
  전체: undefined,
  검수대기: 'pending,detecting,detected',
  검수중: 'reviewing',
  검수완료: 'approved',
  반려: 'rejected',
};
const SORT_MAP = {
  최신순: '-created_at',
  오래된순: 'created_at',
  이름순: 'title',
};
const AVATAR_COLORS = ['#1a61c4', '#8b5cf6', '#22c55e', '#f59e0b', '#ef4444'];

function Dashboard() {
  const navigate = useNavigate();
  const { showAlert } = useDialog();
  const activeOrg = useSelector((state) => state.auth.organization);

  const [stats, setStats] = useState(null);
  const [members, setMembers] = useState([]);
  const [isStatsLoading, setIsStatsLoading] = useState(true);
  const [isDocsLoading, setIsDocsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('전체');
  const [sortOrder, setSortOrder] = useState('최신순');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);

  const filterRef = useRef(null);
  const sortRef = useRef(null);
  useOutsideClick(filterRef, () => setIsFilterOpen(false));
  useOutsideClick(sortRef, () => setIsSortOpen(false));

  const {
    documents,
    setDocuments,
    selectedDoc,
    isModalOpen,
    isDownloading,
    setIsModalOpen,
    handleDocClick,
    handleRename,
    handleDelete,
    handleFavorite,
    handleDownload,
  } = useDocActions();

  const fetchStats = async () => {
    setIsStatsLoading(true);
    try {
      const res = await getDashboardStats();
      setStats(res.data?.data || res.data);
    } catch (err) {
      await showAlert('통계 수치를 불러오는데 실패했습니다.');
    } finally {
      setIsStatsLoading(false);
    }
  };

  const fetchDocuments = async () => {
    setIsDocsLoading(true);
    try {
      const res = await getDocuments({
        status: STATUS_MAP[filterStatus],
        ordering: SORT_MAP[sortOrder],
      });
      const list = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.results)
          ? res.data.results
          : (res.data?.data ?? []);
      setDocuments(list);
    } catch (err) {
      await showAlert('문서 목록을 불러오는데 실패했습니다.');
    } finally {
      setIsDocsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [activeOrg?.id]);
  useEffect(() => {
    fetchDocuments();
  }, [filterStatus, sortOrder, activeOrg?.id]);
  useEffect(() => {
    if (!activeOrg?.id) return;
    const fetchMembers = async () => {
      try {
        const res = await getOrgMembers(activeOrg.id);
        setMembers(res.data ?? []);
      } catch (err) {
        await showAlert('팀원 불러오기에 실패했습니다.');
      }
    };
    fetchMembers();
  }, [activeOrg?.id]);
  const total = stats?.total ?? 0;
  const waiting = stats?.pending ?? 0;
  const processing = stats?.reviewing ?? 0;
  const completed = stats?.approved ?? 0;
  const rejected = stats?.rejected ?? 0;
  const percent =
    total > 0 ? Math.round(((completed + rejected) / total) * 100) : 0;

  const refresh = () => {
    fetchStats();
    fetchDocuments();
  };

  return (
    <DashboardContainer>
      <ProgressSection>
        <SectionHeader>
          <Title>대시보드</Title>
          <TeamInfo>
            <span>{activeOrg?.name ?? '-'}</span>
            <AvatarGroup>
              {members.slice(0, 5).map((m, i) => (
                <Avatar
                  key={m.id}
                  $color={AVATAR_COLORS[i % AVATAR_COLORS.length]}
                  data-tooltip={m.user_name}
                >
                  {m.user_name?.[0] ?? '?'}
                </Avatar>
              ))}
              {members.length > 5 && (
                <AvatarMore>+{members.length - 5}</AvatarMore>
              )}
            </AvatarGroup>
          </TeamInfo>
        </SectionHeader>
        <ProgressBox>
          {isStatsLoading ? (
            <ProgressBody>
              <SkeletonCircle />
              <StatsGrid>
                {Array.from({ length: 5 }).map((_, i) => (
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
                <StatsItem>
                  <span className="label">반려</span>
                  <span className="value bold">{rejected}</span>
                </StatsItem>
              </StatsGrid>
            </ProgressBody>
          )}
        </ProgressBox>
      </ProgressSection>

      <DocumentSection>
        <SectionHeader>
          <Title>공유된 문서</Title>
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
                  {Object.keys(STATUS_MAP).map((s) => (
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
          <NewDocCard onClick={() => navigate('/new-document')}>
            <NewThumb>
              <img src={PlusIcon} alt="새 문서" className="plus-icon" />
            </NewThumb>
            <NewInfo>
              <span className="name">새 문서</span>
            </NewInfo>
          </NewDocCard>
          {isDocsLoading
            ? Array.from({ length: 8 }).map((_, i) => (
                <DocumentCard key={`skeleton-${i}`} isLoading />
              ))
            : documents.map((doc) => (
                <DocumentCard
                  key={doc.id}
                  doc={doc}
                  onClick={() => handleDocClick(doc)}
                />
              ))}
        </DocumentGrid>
      </DocumentSection>

      <DocumentInfo
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          refresh();
        }}
        docInfo={selectedDoc ?? {}}
        onOpenDoc={() => navigate(`/viewer/${selectedDoc?.id}`)}
        onDownload={handleDownload}
        isDownloading={isDownloading}
        onDelete={handleDelete}
        onFavorite={handleFavorite}
        onRename={handleRename}
      />
    </DashboardContainer>
  );
}

export default Dashboard;

const shimmer = keyframes`
  0%   { background-position: -40rem 0; }
  100% { background-position: 40rem 0; }
`;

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

const DashboardContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 2rem 2rem 2rem;
  height: calc(100vh - 13rem);
  background-color: #fafaf8;
  overflow: hidden;
`;

const ProgressSection = styled.section`
  width: 100%;
  max-width: 100.2rem;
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
  gap: 1.2rem;
  font-size: 1.8rem;
  font-weight: 300;
  color: #0f172a;
`;

const AvatarGroup = styled.div`
  display: flex;
  flex-direction: row-reverse;
`;

const Avatar = styled.div`
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  background: ${(props) => props.$color};
  color: #fafaf8;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  font-weight: 300;
  border: 2px solid #fff;
  margin-left: -0.8rem;
  cursor: default;
  title: attr(title);
`;

const AvatarMore = styled.div`
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  background: #94a3b8;
  color: #fafaf8;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  font-weight: 500;
  border: 2px solid #fff;
  margin-left: -0.8rem;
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
  gap: 4.5rem;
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
  font-weight: 300;
  cursor: pointer;
  border-radius: 0.5rem;
  transition: background-color 0.2s;
  &:hover {
    background-color: rgba(117, 132, 156, 0.3);
  }
`;

const NewDocCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  cursor: pointer;
`;

const NewThumb = styled.div`
  aspect-ratio: 3/4;
  background: rgba(117, 132, 156, 0.35);
  box-shadow: 4px 4px 4px 0 rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s;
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

const NewInfo = styled.div`
  text-align: right;
  font-weight: 300;
  .name {
    font-size: 1.6rem;
    color: #0f172a;
  }
`;
