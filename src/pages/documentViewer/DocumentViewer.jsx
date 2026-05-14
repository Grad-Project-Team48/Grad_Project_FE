import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { useParams, useNavigate } from 'react-router-dom';
import DocHeader from './components/DocHeader';
import DocSidebar from './components/DocSidebar';
import PageCanvas from './components/PageCanvas';
import ReviewCanvas from './components/ReviewCanvas';
import ControlBar from './components/ControlBar';
import ReviewSidebar from './components/ReviewSidebar';
import { useDocShortcuts } from '../../hooks/useDocShortcuts';
import { useDocPanning } from '../../hooks/useDocPanning';
import { useDocZoom } from '../../hooks/useDocZoom';
import {
  getDocument,
  updateDocument,
  deleteDocument,
  getDetectionJobs,
  getPiiRegions,
  deletePiiRegion,
  addPiiRegion,
} from '../../api/documents';

function DocumentViewer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const viewerRef = useRef(null);
  const [docData, setDocData] = useState(null);
  const [piiRegions, setPiiRegions] = useState([]);
  const [activeJobId, setActiveJobId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isReviewSidebarOpen, setIsReviewSidebarOpen] = useState(true);
  const [activeTool, setActiveTool] = useState('select');
  const [maskingType, setMaskingType] = useState('black');

  const { scale, zoomIn, zoomOut } = useDocZoom(viewerRef);

  useEffect(() => {
  if (piiRegions.length > 0) {
    console.log('piiRegion 샘플:', piiRegions[0]);
  }
}, [piiRegions]);

  useEffect(() => {
    const initViewer = async () => {
      try {
        setLoading(true);
        const [docRes, jobsRes] = await Promise.all([
          getDocument(id),
          getDetectionJobs(id),
        ]);
        if (docRes.data) setDocData(docRes.data);
        if (jobsRes.data?.length > 0) setActiveJobId(jobsRes.data[0].id);
      } catch (err) {
        console.error('초기 로딩 실패:', err);
      } finally {
        setLoading(false);
      }
    };
    initViewer();
  }, [id]);

  useEffect(() => {
    const fetchRegions = async () => {
      if (!activeJobId) return;
      try {
        const res = await getPiiRegions(activeJobId, currentPage);
        setPiiRegions(res.data?.data || res.data || []);
      } catch (err) {
        console.error('PII 로드 실패:', err);
      }
    };
    fetchRegions();
  }, [activeJobId, currentPage]);

  const handleDeleteRegion = async (regionId) => {
    if (!window.confirm('이 탐지 영역을 삭제하시겠습니까?')) return;
    try {
      await deletePiiRegion(activeJobId, regionId);
      setPiiRegions((prev) => prev.filter((r) => r.id !== regionId));
    } catch {
      alert('영역 삭제에 실패했습니다.');
    }
  };

  const handleToggleFavorite = async () => {
    try {
      const newStatus = !docData.is_favorite;
      await updateDocument(id, { is_favorite: newStatus });
      setDocData({ ...docData, is_favorite: newStatus });
    } catch (err) {
      console.error('즐겨찾기 수정 실패:', err);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('문서를 휴지통으로 이동하시겠습니까?')) return;
    try {
      await deleteDocument(id);
      alert('휴지통으로 이동되었습니다.');
      navigate('/dashboard');
    } catch (err) {
      console.error('삭제 실패:', err);
    }
  };

  //영역 추가
  const handleAddRegion = async (regionData) => {
    try {
      const res = await addPiiRegion(activeJobId, regionData);
      setPiiRegions((prev) => [...prev, res.data.data || res.data]);
    } catch (err) {
      console.error('영역 추가 실패:', err);
    }
  };

  const totalPages = docData?.page_count || 0;
  const currentPageObj = docData?.pages?.find(
    (p) => p.page_number === currentPage,
  );
  const aspectRatio = currentPageObj
    ? currentPageObj.height / currentPageObj.width
    : 1.414;

  useDocShortcuts({
    onZoomIn: zoomIn,
    onZoomOut: zoomOut,
    onPrevPage: () => setCurrentPage((prev) => Math.max(prev - 1, 1)),
    onNextPage: () => setCurrentPage((prev) => Math.min(prev + 1, totalPages)),
    onSpaceDown: () => setIsSpacePressed(true),
    onSpaceUp: () => setIsSpacePressed(false),
  });

  const panEvents = useDocPanning(viewerRef, isSpacePressed);

  if (loading) return <LoadingScreen>데이터를 불러오는 중...</LoadingScreen>;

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
        <DocSidebar
          isOpen={isSidebarOpen}
          onToggle={() => setIsSidebarOpen((prev) => !prev)}
          pages={docData?.pages}
          currentPage={currentPage}
          onPageClick={setCurrentPage}
          activeJobId={activeJobId}
        />

        <ViewerContent>
          <WorkSpace ref={viewerRef} $isPanning={isSpacePressed} {...panEvents}>
            <DocumentWrapper $scale={scale}>
              {isReviewMode ? (
                <ReviewCanvas
                  currentPageObj={currentPageObj}
                  piiRegions={piiRegions}
                  aspectRatio={aspectRatio}
                  onDeleteRegion={handleDeleteRegion}
                  onAddRegion={handleAddRegion}
                  activeTool={activeTool}
                  maskingType={maskingType}
                />
              ) : (
                <PageCanvas
                  currentPageObj={currentPageObj}
                  piiRegions={piiRegions}
                  aspectRatio={aspectRatio}
                />
              )}
            </DocumentWrapper>
          </WorkSpace>

          <ControlBar
            scale={scale}
            onZoomIn={zoomIn}
            onZoomOut={zoomOut}
            currentPage={currentPage}
            totalPages={totalPages}
            isReviewMode={isReviewMode}
            onModeChange={setIsReviewMode}
          />
        </ViewerContent>
        {isReviewMode && (
          <ReviewSidebar
            isOpen={isReviewSidebarOpen}
            onToggle={() => setIsReviewSidebarOpen((prev) => !prev)}
            pages={docData?.pages}
            docId={id}
            activeTool={activeTool}
            onToolChange={setActiveTool}
            maskingType={maskingType}
            onMaskingChange={setMaskingType}
          />
        )}
      </MainBody>
    </ViewerContainer>
  );
}

export default DocumentViewer;

const ViewerContainer = styled.div`
  display: flex;
  flex-direction: column;
  width: 100vw;
  height: 100vh;
  background-color: #FAFAF8;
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
  color: #FAFAF8;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
`;

const ViewerContent = styled.main`
  flex: 1;
  background-color: #FAFAF8;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 5rem;
  overflow: auto;
  position: relative;
`;

const WorkSpace = styled.div`
  background-color: rgba(47, 61, 85, 0.6);
  box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
  padding: 6rem;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  flex-shrink: 0;
  overflow: auto;
  cursor: ${(props) => (props.$isPanning ? 'grab' : 'default')};
  user-select: ${(props) => (props.$isPanning ? 'none' : 'auto')};
  &:active {
    cursor: ${(props) => (props.$isPanning ? 'grabbing' : 'default')};
  }
`;

const DocumentWrapper = styled.div`
  transform: scale(${(props) => props.$scale});
  transform-origin: 0 0;
  transition: transform 0.1s ease-out;
`;
