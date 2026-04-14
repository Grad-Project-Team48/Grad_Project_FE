import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { useParams, useNavigate } from 'react-router-dom';
import DocHeader from './components/DocHeader';
import IconMagnifier from '../../assets/icon_magnifier.svg';
import IconMinimizer from '../../assets/icon_minimizer.svg';
import { useDocShortcuts } from '../../hooks/useDocShortcuts';
import { useDocPanning } from '../../hooks/useDocPanning';
import {
  getDocument,
  updateDocument,
  deleteDocument,
  getDocumentDownloadUrl,
  getDetectionJobs,
  getPiiRegions,
  deletePiiRegion,
} from '../../api/documents';

// 헬퍼 함수
const getImageUrl = (imageKey) => {
  if (!imageKey) return '';
  return `http://localhost:9000/documents/${imageKey}`;
};

function DocumentViewer() {
  const { id } = useParams(); // URL/:id
  const navigate = useNavigate();
  const viewerRef = useRef(null);

  // --- 상태 관리 ---
  const [docData, setDocData] = useState(null);
  const [piiRegions, setPiiRegions] = useState([]); // 현재 페이지의 탐지 영역
  const [activeJobId, setActiveJobId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState(1.0); // 페이지 확대/축소
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isSpacePressed, setIsSpacePressed] = useState(false); // 드래그 모드 상태
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 문서 데이터 불러오기
  useEffect(() => {
    const initViewer = async () => {
      try {
        setLoading(true);
        setError(null);

        const [docRes, jobsRes] = await Promise.all([
          getDocument(id),
          getDetectionJobs(id),
        ]);

        if (docRes.data) setDocData(docRes.data);
        if (jobsRes.data && jobsRes.data.length > 0) {
          setActiveJobId(jobsRes.data[0].id);
        }
      } catch (error) {
        console.error('초기 로딩 실패:', error);
      } finally {
        setLoading(false);
      }
    };
    initViewer();
  }, [id]);

  // 페이지 변경 시 PII 영역 로드
  useEffect(() => {
    const fetchRegions = async () => {
      if (!activeJobId) return;
      try {
        const res = await getPiiRegions(activeJobId, currentPage);
        setPiiRegions(res.data || []);
      } catch (error) {
        console.error('PII 로드 실패:', error);
      }
    };
    fetchRegions();
  }, [activeJobId, currentPage]);

  // 핸들러
  const handleDeleteRegion = async (regionId) => {
    if (!window.confirm('이 탐지 영역을 삭제하시겠습니까?')) return;
    try {
      await deletePiiRegion(activeJobId, regionId);
      setPiiRegions((prev) => prev.filter((r) => r.id !== regionId));
    } catch (error) {
      alert('영역 삭제에 실패했습니다.');
    }
  };

  const handleToggleFavorite = async () => {
    try {
      const newStatus = !docData.is_favorite;
      await updateDocument(id, { is_favorite: newStatus });
      setDocData({ ...docData, is_favorite: newStatus });
    } catch (error) {
      console.error('즐겨찾기 수정 실패:', error);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('문서를 휴지통으로 이동하시겠습니까?')) {
      try {
        await deleteDocument(id);
        alert('휴지통으로 이동되었습니다.');
        navigate('/dashboard');
      } catch (error) {
        console.error('삭제 실패:', error);
      }
    }
  };

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.1, 3.0)); // 최대 300%
  const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.1, 0.5)); // 최소 50%

  // 데이터 계산
  const totalPages = docData?.page_count || 0;
  const currentPageObj = docData?.pages?.find(
    (p) => p.page_number === currentPage,
  );
  const mainImageUrl = getImageUrl(currentPageObj?.image_key);

  const aspectRatio = currentPageObj
    ? currentPageObj.height / currentPageObj.width
    : 1.414;

  // 단축키
  useDocShortcuts({
    onZoomIn: handleZoomIn,
    onZoomOut: handleZoomOut,
    onPrevPage: () => setCurrentPage((prev) => Math.max(prev - 1, 1)),
    onNextPage: () => setCurrentPage((prev) => Math.min(prev + 1, totalPages)),
    onSpaceDown: () => setIsSpacePressed(true),
    onSpaceUp: () => setIsSpacePressed(false),
  });
  const panEvents = useDocPanning(viewerRef, isSpacePressed);

  if (loading) return <LoadingScreen>데이터를 불러오는 중...</LoadingScreen>; // 로딩 해제

  return (
    <ViewerContainer>
      <DocHeader
        docId={id}
        docTitle={docData?.title || '제목 없음'}
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        isFavorite={docData?.is_favorite}
        onFavorite={handleToggleFavorite}
        onDelete={handleDelete}
      />

      <MainBody>
        <Sidebar $isOpen={isSidebarOpen}>
          {docData?.pages?.map((page) => (
            <ThumbnailWrapper
              key={page.page_number}
              $isCurrent={currentPage === page.page_number}
              onClick={() => setCurrentPage(page.page_number)}
            >
              <div className="thumb-box">
                <img
                  src={getImageUrl(page.image_key)}
                  alt={`p-${page.page_number}`}
                />
              </div>
              <div className="page-num">{page.page_number}</div>
            </ThumbnailWrapper>
          ))}
        </Sidebar>

        {/* 뷰어 영역 */}
        <ViewerContent
          ref={viewerRef}
          $isPanning={isSpacePressed}
          {...panEvents}
        >
          <DocumentWrapper $scale={scale}>
            <PageCanvas $ratio={aspectRatio}>
              {/* 문서 이미지 */}
              {mainImageUrl && (
                <img
                  src={mainImageUrl}
                  alt="document-page"
                  style={{ width: '100%' }}
                />
              )}

              {/* PII 탐지 오버레이 */}
              <DetectionOverlay>
                {currentPageObj &&
                  piiRegions.map((region) => (
                    <PiiBox
                      key={region.id}
                      $x={region.x * 100}
                      $y={region.y * 100}
                      $w={region.width * 100}
                      $h={region.height * 100}
                    >
                      <span className="pii-label">{region.label}</span>
                      <button
                        className="pii-del"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteRegion(region.id);
                        }}
                      >
                        ×
                      </button>
                    </PiiBox>
                  ))}
              </DetectionOverlay>
            </PageCanvas>
          </DocumentWrapper>

          {/* 하단 컨트롤바 */}
          <ControlBar>
            <ZoomSection>
              <IconBtn onClick={handleZoomOut}>
                <img src={IconMinimizer} alt="축소" />
              </IconBtn>
              <ZoomText>{Math.round(scale * 100)}%</ZoomText>
              <IconBtn onClick={handleZoomIn}>
                <img src={IconMagnifier} alt="확대" />
              </IconBtn>
            </ZoomSection>
            <Divider />
            <PageIndicator>
              {currentPage} / {totalPages}
            </PageIndicator>
          </ControlBar>
        </ViewerContent>

        <RightToolbar />
      </MainBody>
    </ViewerContainer>
  );
}

export default DocumentViewer;

// --- 스타일 정의 ---
const ViewerContainer = styled.div`
  display: flex;
  flex-direction: column;
  width: 100vw;
  height: 100vh;
  background-color: #fff;
  overflow: hidden;
`;

const MainBody = styled.div`
  display: flex;
  flex: 1;
  overflow: hidden;
`;

const LoadingScreen = styled.div`
  width: 100vw;
  height: 100vh;
  background: rgba(47, 61, 85, 0.6);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
`;

const Sidebar = styled.aside`
  width: ${(props) => (props.$isOpen ? '20rem' : '0')};
  background: rgba(47, 61, 85, 0.8);
  box-shadow: 5px 0 10px 0 rgba(0, 0, 0, 0.25);
  transition: width 0.3s ease;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: ${(props) => (props.$isOpen ? '2rem 0' : '0')};
  gap: 2rem;

  &::-webkit-scrollbar {
    width: 0.6rem;
  }
  &::-webkit-scrollbar-thumb {
    background: #2f3d55;
    border-radius: 10px;
  }
`;

const ThumbnailWrapper = styled.div`
  cursor: pointer;
  .thumb-box {
    width: 12rem;
    aspect-ratio: 1/1.414;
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

const ViewerContent = styled.main`
  flex: 1;
  background-color: #f1f5f9;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 8rem 5rem;
  overflow: auto;
  position: relative;
  cursor: ${(props) => (props.$isPanning ? 'grab' : 'default')};
  &:active {
    cursor: ${(props) => (props.$isPanning ? 'grabbing' : 'default')};
  }
`;

const DocumentWrapper = styled.div`
  transform: scale(${(props) => props.$scale});
  transform-origin: top center;
  transition: transform 0.2s ease-out;
`;

const PageCanvas = styled.div`
  position: relative;
  width: 70rem;
  aspect-ratio: 1 / ${(props) => props.$ratio};
  background-color: #fff;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  img {
    pointer-events: none;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
`;

const DetectionOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
`;

const PiiBox = styled.div.attrs((props) => ({
  style: {
    left: `${props.$x}%`,
    top: `${props.$y}%`,
    width: `${props.$w}%`,
    height: `${props.$h}%`,
  },
}))`
  position: absolute;
  border: 2px solid #ff0000;
  background: rgba(239, 68, 68, 0.15);
  pointer-events: auto;
  transition: background 0.2s;

  &:hover {
    background: rgba(239, 68, 68, 0.3);
    .pii-del {
      display: flex;
    }
  }

  .pii-label {
    position: absolute;
    top: -2rem;
    left: -2px;
    background: #ef4444;
    color: white;
    font-size: 1rem;
    padding: 0.1rem 0.5rem;
    border-radius: 2px 2px 0 0;
  }

  .pii-del {
    position: absolute;
    top: -2rem;
    right: -2px;
    background: #334155;
    color: white;
    border: none;
    width: 2rem;
    height: 2rem;
    display: none;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }
`;

const ControlBar = styled.div`
  position: fixed;
  bottom: 3rem;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 0.8rem 2rem;
  background: white;
  border-radius: 100px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 100;
`;

const ZoomSection = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const ZoomText = styled.span`
  font-size: 1.2rem;
  min-width: 4rem;
  text-align: center;
`;

const Divider = styled.div`
  width: 1px;
  height: 2rem;
  background: #e2e8f0;
`;

const PageIndicator = styled.div`
  font-size: 1.2rem;
`;

const IconBtn = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  img {
    width: 1.5rem;
  }
`;

const RightToolbar = styled.div`
  width: 5rem;
  background-color: #1e293b;
`;
