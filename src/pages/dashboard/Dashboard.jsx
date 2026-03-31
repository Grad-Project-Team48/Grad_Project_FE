import React, { useRef, useState } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import useOutsideClick from '../../hooks/useOutsideClick';
import Dropdown from '../../components/Dropdown';
import ToggleIcon from '../../assets/btn_toggle.svg';
import PlusIcon from '../../assets/icon_plus.svg';
import DocumentInfo from '../../components/DocumentInfo';
function Dashboard() {
  const navigate = useNavigate();

  // 임시 데이터
  const stats = {
    percent: 50,
    total: 10,
    waiting: 0,
    processing: 5,
    completed: 5,
  };
  const teams = { name: '팀 01' };
  const documents = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    name: '문서이름',
    date: '2026.03.30',
  }));

  const [filterStatus, setFilterStatus] = useState('전체');
  const [sortOrder, setSortOrder] = useState('최신순');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);
  // 문서정보 모달 열었다 닫기
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);

  const filterRef = useRef(null);
  const sortRef = useRef(null);

  useOutsideClick(filterRef, () => setIsFilterOpen(false));
  useOutsideClick(sortRef, () => setIsSortOpen(false));

  const handleDocClick = (doc) => {
    setSelectedDoc({
      ...doc,
      team: '팀 01',
      owner: '류다형',
      updateDate: '2026.03.31',
      progress: 40,
    });
    setIsModalOpen(true);
  };

  return (
    <DashboardContainer>
      {/* --- 상단 현황 섹션 --- */}
      <ProgressSection>
        <SectionHeader>
          <Title>대시보드</Title>
          <TeamInfo>
            <span>{teams.name}</span>
            <div className="member-avatars" />
          </TeamInfo>
        </SectionHeader>

        <ProgressBox>
          <ProgressBody>
            <ChartWrapper>
              <CircularProgress $percent={stats.percent}>
                <div className="inner-text">
                  <strong>{stats.percent}%</strong>
                </div>
              </CircularProgress>
            </ChartWrapper>
            <StatsGrid>
              <StatsItem>
                <span className="label">문서 수</span>
                <span className="value bold">{stats.total}</span>
              </StatsItem>
              <StatsItem>
                <span className="label">검수 대기</span>
                <span className="value bold">{stats.waiting}</span>
              </StatsItem>
              <StatsItem>
                <span className="label">검수 중</span>
                <span className="value bold">{stats.processing}</span>
              </StatsItem>
              <StatsItem>
                <span className="label">검수 완료</span>
                <span className="value bold">{stats.completed}</span>
              </StatsItem>
            </StatsGrid>
          </ProgressBody>
        </ProgressBox>
      </ProgressSection>

      {/* --- 하단 문서 섹션 --- */}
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

        <DocumentBody>
          <DocumentGrid>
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
            {documents.map((doc) => (
              <DocumentCard key={doc.id} onClick={() => handleDocClick(doc)}>
                <DocThumbnail />
                <DocInfo>
                  <span className="name">{doc.name}</span>
                  <span className="date">{doc.date}</span>
                </DocInfo>
              </DocumentCard>
            ))}
            {/* 모달 */}
            <DocumentInfo
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              docInfo={selectedDoc}
              onOpenDoc={() => navigate(`/editor/${selectedDoc.id}`)}
              onDownload={() => console.log('다운로드 실행')}
            />
          </DocumentGrid>
        </DocumentBody>
      </DocumentSection>
    </DashboardContainer>
  );
}

export default Dashboard;

// --- 스타일 정의 ---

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
    #1a61c4 ${(props) => (props.$percent || 0) * 3.6}deg,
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
  background-color: #75849c4d; /* 투명도 조정 */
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
  }
  &:hover {
    .plus-icon {
      opacity: 1;
      transform: scale(1.1);
    }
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
