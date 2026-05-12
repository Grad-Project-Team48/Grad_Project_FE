import React, { useState } from 'react';
import styled from 'styled-components';
import { getPiiRegions, getMyReviews } from '../../../api/documents';

const getImageUrl = (imageKey) => {
  if (!imageKey) return '';
  return `http://localhost:9000/documents/${imageKey}`;
};

const TABS = [
  { id: 'pages', label: '전체 페이지' },
  { id: 'pii', label: 'PII 영역' },
  { id: 'reviews', label: '내 검수 목록' },
];

function DocSidebar({ isOpen, pages, currentPage, onPageClick, activeJobId }) {
  const [activeTab, setActiveTab] = useState('pages');
  const [isTabOpen, setIsTabOpen] = useState(false);
  const [piiRegions, setPiiRegions] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleTabSelect = async (tab) => {
    setActiveTab(tab.id);
    setIsTabOpen(false);

    if (tab.id === 'pii' && activeJobId) {
      setLoading(true);
      try {
        const res = await getPiiRegions(activeJobId);
        setPiiRegions(res.data || []);
      } catch (err) {
        console.error('PII 로드 실패:', err);
      } finally {
        setLoading(false);
      }
    }

    if (tab.id === 'reviews') {
      setLoading(true);
      try {
        const res = await getMyReviews();
        setMyReviews(res.data?.data || []);
      } catch (err) {
        console.error('검수 목록 로드 실패:', err);
      } finally {
        setLoading(false);
      }
    }
  };

  const currentTabLabel = TABS.find((t) => t.id === activeTab)?.label;

  return (
    <SidebarContainer $isOpen={isOpen}>
      {/* 탭 선택 버튼 */}
      <TabSelector>
        <TabToggleBtn onClick={() => setIsTabOpen(!isTabOpen)}>
          {currentTabLabel} ▾
        </TabToggleBtn>
        {isTabOpen && (
          <TabDropdown>
            {TABS.map((tab) => (
              <TabOption
                key={tab.id}
                $active={activeTab === tab.id}
                onClick={() => handleTabSelect(tab)}
              >
                {tab.label}
              </TabOption>
            ))}
          </TabDropdown>
        )}
      </TabSelector>

      {/* 사이드바 내용 */}
      <ContentArea>
        {loading && <StatusMsg>불러오는 중...</StatusMsg>}

        {/* 전체 페이지 */}
        {!loading && activeTab === 'pages' && (
          <>
            {pages?.map((page) => (
              <ThumbnailWrapper
                key={page.page_number}
                $isCurrent={currentPage === page.page_number}
                onClick={() => onPageClick(page.page_number)}
              >
                <div
                  className="thumb-box"
                  style={{ aspectRatio: `${page.width} / ${page.height}` }}
                >
                  <img
                    src={getImageUrl(page.image_key)}
                    alt={`p-${page.page_number}`}
                  />
                </div>
                <div className="page-num">{page.page_number}</div>
              </ThumbnailWrapper>
            ))}
          </>
        )}

        {/* PII 영역 */}
        {!loading && activeTab === 'pii' && (
          <>
            {piiRegions.length === 0 ? (
              <StatusMsg>탐지된 영역이 없습니다.</StatusMsg>
            ) : (
              piiRegions.map((region) => (
                <RegionItem key={region.id}>
                  <RegionType>{region.pii_type}</RegionType>
                  <RegionText>{region.original_text || '-'}</RegionText>
                  <RegionPage>{region.page_number}p</RegionPage>
                </RegionItem>
              ))
            )}
          </>
        )}

        {/* 내 검수 목록 */}
        {!loading && activeTab === 'reviews' && (
          <>
            {myReviews.length === 0 ? (
              <StatusMsg>검수할 문서가 없습니다.</StatusMsg>
            ) : (
              myReviews.map((doc) => (
                <ReviewItem key={doc.id}>
                  <span className="title">{doc.title}</span>
                  <span className="status">{doc.status}</span>
                </ReviewItem>
              ))
            )}
          </>
        )}
      </ContentArea>
    </SidebarContainer>
  );
}

export default DocSidebar;

// --- 스타일 ---

const SidebarContainer = styled.aside`
  width: ${(props) => (props.$isOpen ? '16rem' : '0')};
  background: rgba(47, 61, 85, 0.8);
  box-shadow: 4px 0 10px 0 rgba(0, 0, 0, 0.5);
  transition: width 0.3s ease;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: ${(props) => (props.$isOpen ? '1rem 0' : '0')};
  gap: 1rem;
  position: relative;
`;

const TabSelector = styled.div`
  width: 100%;
  padding: 0 1rem;
  position: relative;
  flex-shrink: 0;
`;

const TabToggleBtn = styled.button`
  width: 100%;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 0.5rem;
  color: white;
  font-size: 1.2rem;
  font-weight: 300;
  font-family: 'GMarket Sans';
  padding: 0.8rem 1rem;
  cursor: pointer;
  text-align: left;
  display: flex;
  justify-content: space-between;
  align-items: center;
  &:hover {
    background: rgba(255, 255, 255, 0.2);
  }
`;

const TabDropdown = styled.div`
  position: absolute;
  top: calc(100% + 0.5rem);
  left: 1rem;
  right: 1rem;
  background: white;
  border-radius: 0.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  overflow: hidden;
  z-index: 300;
`;

const TabOption = styled.div`
  padding: 1rem 1.2rem;
  font-size: 1.2rem;
  font-weight: 300;
  color: #0f172a;
  cursor: pointer;
  background: ${(props) =>
    props.$active ? 'rgba(26, 97, 196, 0.1)' : 'transparent'};
  &:hover {
    background: rgba(26, 97, 196, 0.15);
  }
`;

const ContentArea = styled.div`
  flex: 1;
  overflow-y: auto;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  padding-bottom: 2rem;

  &::-webkit-scrollbar {
    width: 0.4rem;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.3);
    border-radius: 1rem;
  }
`;

const ThumbnailWrapper = styled.div`
  cursor: pointer;
  .thumb-box {
    width: 12rem;
    background: #fff;
    margin-bottom: 0.5rem;
    border: 3px solid
      ${(props) => (props.$isCurrent ? '#3b82f6' : 'transparent')};
    overflow: hidden;
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
  .page-num {
    color: #fff;
    font-size: 1.1rem;
    text-align: center;
  }
`;

const RegionItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 0.8rem;
  margin: 0 0.5rem;
  border-radius: 0.5rem;
  background: rgba(255, 255, 255, 0.08);
  width: calc(100% - 1rem);
  font-size: 1.2rem;
`;

const RegionType = styled.span`
  background: rgba(26, 97, 196, 0.8);
  color: white;
  padding: 0.2rem 0.5rem;
  border-radius: 10rem;
  font-size: 0.9rem;
  font-weight: 500;
  flex-shrink: 0;
`;

const RegionText = styled.span`
  flex: 1;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 300;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const RegionPage = styled.span`
  color: rgba(255, 255, 255, 0.4);
  font-size: 1rem;
  flex-shrink: 0;
`;

const ReviewItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: 0.8rem;
  margin: 0 0.5rem;
  border-radius: 0.5rem;
  background: rgba(255, 255, 255, 0.08);
  width: calc(100% - 1rem);
  cursor: pointer;
  &:hover {
    background: rgba(255, 255, 255, 0.15);
  }

  .title {
    font-size: 1.2rem;
    font-weight: 300;
    color: white;
  }
  .status {
    font-size: 1rem;
    color: rgba(255, 255, 255, 0.4);
  }
`;

const StatusMsg = styled.p`
  text-align: center;
  padding: 3rem 1rem;
  font-size: 1.2rem;
  color: rgba(255, 255, 255, 0.4);
  font-weight: 300;
`;
