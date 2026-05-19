import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import styled from 'styled-components';
import DocHeader from './components/DocHeader';
import DocSidebar from './components/DocSidebar';
import PageCanvas from './components/PageCanvas';
import ReviewCanvas from './components/ReviewCanvas';
import ControlBar from './components/ControlBar';
import ReviewSidebar from './components/ReviewSidebar';
import ToggleBtn from '../../assets/btn_toggle.svg';
import { useDocShortcuts } from '../../hooks/useDocShortcuts';
import { useDocPanning } from '../../hooks/useDocPanning';
import { useDocZoom } from '../../hooks/useDocZoom';
import { useCollaboration } from '../../hooks/useCollaboration';
import {
  getDocument,
  updateDocument,
  deleteDocument,
  getDetectionJobs,
  getPiiRegions,
  deletePiiRegion,
  addPiiRegion,
  assignReviewer,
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

  const handleModeChange = async (newMode) => {
    if (!newMode) {
      setIsReviewMode(false);
      return;
    }
    if (docData?.status === 'reviewing') {
      setIsReviewMode(true);
      return;
    }
    if (docData?.status === 'detected') {
      if (!window.confirm('검수를 시작하시겠습니까?')) return;
      try {
        await assignReviewer(id, user.id);
        setDocData((prev) => ({ ...prev, status: 'reviewing' }));
        setIsReviewMode(true);
      } catch {
        alert('검수 시작에 실패했습니다.');
      }
      return;
    }
    alert('검수를 시작할 수 없는 상태입니다.');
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

  const {
    users,
    cursors,
    locks,
    sendCursorMove,
    lockArea,
    unlockArea,
    isAreaLocked,
    getLockedBy,
  } = useCollaboration(id) ?? {};

  // 페이지 변경 시 락 처리
  const pageAreaId = `page:${currentPage}`;
  const isCurrentPageLocked = isAreaLocked(pageAreaId);
  const lockedBy = getLockedBy(pageAreaId);

  // 검수 모드 진입시 현제 페이지 락
  useEffect(() => {
    if (isReviewMode) {
      lockArea(pageAreaId);
    } else {
      unlockArea(pageAreaId);
    }
    return () => unlockArea(pageAreaId);
  }, [isReviewMode, currentPage]);

  if (loading) return <LoadingScreen>불러오는 중...</LoadingScreen>;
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
        collaborate={users}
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
                  cursors={cursors}
                  onCursorMove={sendCursorMove}
                  isLocked={isCurrentPageLocked}
                  lockedBy={lockedBy}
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

          {/* 페이지 이동 버튼 */}
          <PageNavButtons>
            <PageNavBtn
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage <= 1}
            >
              <img
                src={ToggleBtn}
                alt="이전"
                style={{ transform: 'rotate(180deg)' }}
              />
            </PageNavBtn>
            <PageNavBtn
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage >= totalPages}
            >
              <img src={ToggleBtn} alt="다음" />
            </PageNavBtn>
          </PageNavButtons>
          <ControlBar
            scale={scale}
            onZoomIn={zoomIn}
            onZoomOut={zoomOut}
            currentPage={currentPage}
            totalPages={totalPages}
            isReviewMode={isReviewMode}
            onModeChange={setIsReviewMode}
            onPrevPage={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            onNextPage={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            onModeChange={handleModeChange}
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
            currentPage={currentPage}
            isLocked={isCurrentPageLocked}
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
  background-color: #fafaf8;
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
  color: #fafaf8;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
`;
const ViewerContent = styled.main`
  flex: 1;
  background-color: #fafaf8;
  display: flex;
  flex-direction: row;
  /* justify-content: center; */
  align-items: center;
  position: relative;
  overflow: hidden;
  padding: 5rem;
  gap: 1.5rem;
`;

const WorkSpace = styled.div`
  background-color: rgba(47, 61, 85, 0.6);
  box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
  border-radius: 0rem;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: auto;
  cursor: ${(props) => (props.$isPanning ? 'grab' : 'default')};
  user-select: ${(props) => (props.$isPanning ? 'none' : 'auto')};
  &:active {
    cursor: ${(props) => (props.$isPanning ? 'grabbing' : 'default')};
  }
`;

const PageNavButtons = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3rem;
  z-index: 50;
  flex-shrink: 0;
`;

const PageNavBtn = styled.button`
  width: 4.5rem;
  height: 4.5rem;
  border-radius: 50%;
  background: rgba(47, 61, 85, 0.4);
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  img {
    width: 2rem;
    filter: brightness(0) invert(1);
  }
  &:hover:not(:disabled) {
    background: rgba(47, 61, 85, 0.7);
    transform: scale(1.05);
  }
  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
`;

const DocumentWrapper = styled.div`
  transform: scale(${(props) => props.$scale});
  transform-origin: 0 0;
  transition: transform 0.1s ease-out;
  margin: 4rem;
`;
