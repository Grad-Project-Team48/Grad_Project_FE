import React, { useState } from 'react';
import styled from 'styled-components';
import Dropdown from '../../../components/Dropdown';
import { useDialog } from '../../../context/DialogContext';
import { getPiiRegions } from '../../../api/documents';
import { getPiiLabel, getConfidenceColor } from '../../../constants/piiTypes';

const getImageUrl = (imageKey) =>
  imageKey
    ? `${import.meta.env.VITE_MINIO_URL ?? 'http://localhost:9000'}/documents/${imageKey}`
    : '';

const TABS = [
  { id: 'pages', label: '전체 페이지' },
  { id: 'pii', label: '개인정보 영역' },
];


function DocSidebar({
  isOpen,
  onToggle,
  pages,
  currentPage,
  onPageClick,
  activeJobId,
}) {
  const { showAlert } = useDialog();
  const [activeTab, setActiveTab] = useState('pages');
  const [isTabOpen, setIsTabOpen] = useState(false);
  const [piiRegions, setPiiRegions] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleTabSelect = async (tab) => {
    setActiveTab(tab.id);
    setIsTabOpen(false);
    if (tab.id === 'pii' && activeJobId) {
      setLoading(true);
      try {
        const res = await getPiiRegions(activeJobId);
        setPiiRegions(res.data?.data || res.data || []);
      } catch (err) {
        await showAlert('개인정보 영역 로드에 실패했습니다.');
      } finally {
        setLoading(false);
      }
    }
  };

  const currentTabLabel = TABS.find((t) => t.id === activeTab)?.label;

  return (
    <SidebarContainer $isOpen={isOpen}>
      <ToggleBtn onClick={onToggle}>{isOpen ? '‹' : '›'}</ToggleBtn>
      {isOpen && (
        <>
          <TabSelector>
            <TabToggleBtn onClick={() => setIsTabOpen(!isTabOpen)}>
              {currentTabLabel} ▾
            </TabToggleBtn>
            {isTabOpen && (
              <Dropdown width="14rem" top="calc(100% + 0.5rem)" left="1rem">
                {TABS.map((tab) => (
                  <TabOption
                    key={tab.id}
                    $active={activeTab === tab.id}
                    onClick={() => handleTabSelect(tab)}
                  >
                    {tab.label}
                  </TabOption>
                ))}
              </Dropdown>
            )}
          </TabSelector>

          <ContentArea>
            {loading && <StatusMsg>불러오는 중...</StatusMsg>}

            {!loading &&
              activeTab === 'pages' &&
              pages?.map((page) => (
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

            {!loading &&
              activeTab === 'pii' &&
              (piiRegions.length === 0 ? (
                <StatusMsg>탐지된 개인정보가 없습니다.</StatusMsg>
              ) : (
                piiRegions.map((region) => {
                  const pageNum =
                    pages?.find((p) => p.id === region.page_id)?.page_number ??
                    region.page_id;
                  return (
                    <RegionItem
                      key={region.id}
                      onClick={() => {
                        const page = pages?.find(
                          (p) => p.id === region.page_id,
                        );
                        if (page) onPageClick(page.page_number);
                      }}
                    >
                      <ConfidenceDot $grade={region.confidence_grade}>
                        <DotTooltip>
                          신뢰도:{' '}
                          {region.confidence_grade === 'high' ? '높음' : '중간'}
                        </DotTooltip>
                      </ConfidenceDot>
                      <RegionText>{region.original_text || '-'}</RegionText>
                      <RegionPage>pg.{pageNum}</RegionPage>
                    </RegionItem>
                  );
                })
              ))}
          </ContentArea>
        </>
      )}
    </SidebarContainer>
  );
}

export default DocSidebar;

const SidebarContainer = styled.aside`
  width: ${(props) => (props.$isOpen ? '16rem' : '0rem')};
  background: rgba(47, 61, 85, 0.8);
  box-shadow: 4px 0 10px 0 rgba(0, 0, 0, 0.5);
  transition: width 0.3s ease;
  overflow: visible;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: ${(props) => (props.$isOpen ? '1rem 0' : '0')};
  gap: 1rem;
  position: relative;
`;

const ToggleBtn = styled.button`
  position: absolute;
  top: 50%;
  right: -3rem;
  transform: translateY(-50%);
  width: 3rem;
  height: 100%;
  background: rgba(47, 61, 85, 0.8);
  border: none;
  cursor: pointer;
  font-size: 1.6rem;
  color: #fafaf8;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 2px 0 6px rgba(0, 0, 0, 0.3);
  z-index: 10;
  transition: background 0.2s;
  &:hover {
    background: rgba(47, 61, 85, 0.9);
  }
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
  color: #fafaf8;
  font-size: 1.2rem;
  font-weight: 300;
  font-family: 'GMarket Sans';
  padding: 0.5rem 1rem;
  cursor: pointer;
  text-align: left;
  display: flex;
  justify-content: space-between;
  align-items: center;
  &:hover {
    background: rgba(255, 255, 255, 0.2);
  }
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
  cursor: pointer;
  &:hover {
    background: rgba(255, 255, 255, 0.15);
  }
  transition: all 0.3s ease;
`;

const ConfidenceDot = styled.div`
  position: relative;
  width: 0.8rem;
  height: 0.8rem;
  border-radius: 50%;
  background: ${(props) => getConfidenceColor(props.$grade)};
  flex-shrink: 0;
  cursor: default;

  &:hover > div {
    opacity: 1;
    pointer-events: auto;
  }
`;

const DotTooltip = styled.div`
  position: absolute;
  left: 1.2rem;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(15, 23, 42, 0.9);
  color: #fafaf8;
  font-size: 1rem;
  font-weight: 300;
  padding: 0.3rem 0.7rem;
  border-radius: 0.4rem;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s;
  z-index: 10;
`;

const RegionText = styled.span`
  flex: 1;
  color: #fafaf8;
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

const StatusMsg = styled.p`
  text-align: center;
  padding: 3rem 1rem;
  font-size: 1.2rem;
  color: rgba(255, 255, 255, 0.4);
  font-weight: 300;
`;
