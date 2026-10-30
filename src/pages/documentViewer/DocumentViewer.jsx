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
import { useDialog } from '../../context/DialogContext';
import {
  getDocument,
  updateDocument,
  deleteDocument,
  getDetectionJobs,
  getPiiRegions,
  updatePiiRegion,
  deletePiiRegion,
  addPiiRegion,
  assignReviewer,
} from '../../api/documents';

function DocumentViewer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showAlert, showConfirm } = useDialog();
  const viewerRef = useRef(null);
  const user = useSelector((state) => state.auth.user);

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
  const selfSubmittedRef = useRef(false);

  const { scale, setScale, zoomIn, zoomOut } = useDocZoom(viewerRef);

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
      } catch {
        await showAlert('문서 로딩에 실패했습니다.');
      } finally {
        setLoading(false);
      }
    };
    initViewer();
  }, [id]);

  useEffect(() => {
    if (!docData || !viewerRef.current) return;
    const page = docData.pages?.[0];
    if (!page) return;
    const viewer = viewerRef.current;
    const padding = 80; // 상하좌우 여백
    const fitW = (viewer.clientWidth - padding) / page.width;
    const fitH = (viewer.clientHeight - padding) / page.height;
    const fit = Math.max(Math.min(fitW, fitH), 0.6);
    setScale(+fit.toFixed(2));
  }, [docData]);

  // 다른 사용자가 영역을 바꾸면 증가 → 현재 페이지 영역을 다시 불러옴
  const [regionsVersion, setRegionsVersion] = useState(0);

  useEffect(() => {
    const fetchRegions = async () => {
      if (!activeJobId) return;
      try {
        const res = await getPiiRegions(activeJobId, currentPage);
        setPiiRegions(res.data?.data || res.data || []);
      } catch {
        await showAlert('개인정보 영역 로드에 실패했습니다.');
      }
    };
    fetchRegions();
  }, [activeJobId, currentPage, regionsVersion]);

  // 검수 중 다른 사용자가 승인/반려하면 검수 모드를 종료
  useEffect(() => {
    if (!isReviewMode) return;
    const interval = setInterval(async () => {
      try {
        const res = await getDocument(id);
        const status = res.data?.status;
        if (selfSubmittedRef.current) return;
        if (status === 'approved' || status === 'rejected') {
          clearInterval(interval);
          setDocData((prev) => ({ ...prev, status }));
          setIsReviewMode(false);
          await showAlert(
            status === 'approved'
              ? '다른 사용자가 문서를 승인하여 검수가 종료되었습니다.'
              : '다른 사용자가 문서를 반려하여 검수가 종료되었습니다.',
          );
        }
      } catch {}
    }, 3000);
    return () => clearInterval(interval);
  }, [isReviewMode, id]);

  // 문서에 저장된 마스킹 유형을 선택 상태에 반영
  useEffect(() => {
    if (!activeJobId) return;
    getPiiRegions(activeJobId)
      .then((res) => {
        const all = res.data?.data || res.data || [];
        const types = new Set(all.map((r) => r.masking_type));
        if (types.size === 1) setMaskingType([...types][0]);
      })
      .catch(() => {});
  }, [activeJobId]);

  // 마스킹 유형은 문서 전체 영역에 적용 (이후 추가 영역도 동일)
  const handleMaskingChange = async (type) => {
    if (type === maskingType) return;
    const prevType = maskingType;
    setMaskingType(type);
    try {
      const res = await getPiiRegions(activeJobId);
      const all = res.data?.data || res.data || [];
      await Promise.all(
        all
          .filter((r) => r.masking_type !== type)
          .map((r) =>
            updatePiiRegion(activeJobId, r.id, { masking_type: type }),
          ),
      );
      setPiiRegions((prev) => prev.map((r) => ({ ...r, masking_type: type })));
      sendAreaChange?.('masking', { type: 'masking', maskingType: type });
    } catch {
      setMaskingType(prevType);
      await showAlert('마스킹 유형 변경에 실패했습니다.');
    }
  };

  const handleDeleteRegion = async (regionId) => {
    const ok = await showConfirm('탐지 영역을 삭제하시겠습니까?');
    if (!ok) return;
    try {
      await deletePiiRegion(activeJobId, regionId);
      setPiiRegions((prev) => prev.filter((r) => r.id !== regionId));
      sendAreaChange?.(pageAreaId, { type: 'regions' });
    } catch {
      await showAlert('영역 삭제에 실패했습니다.');
    }
  };

  const handleToggleFavorite = async () => {
    try {
      const newStatus = !docData.is_favorite;
      await updateDocument(id, { is_favorite: newStatus });
      setDocData((prev) => ({ ...prev, is_favorite: newStatus }));
    } catch {
      await showAlert('즐겨찾기 설정에 실패했습니다.');
    }
  };

  const handleDelete = async () => {
    const ok = await showConfirm('문서를 휴지통으로 이동하시겠습니까?');
    if (!ok) return;
    try {
      await deleteDocument(id);
      await showAlert('휴지통으로 이동되었습니다.');
      navigate('/dashboard');
    } catch {
      await showAlert('문서를 휴지통으로 옮길 수 없습니다.');
    }
  };

  const handleAddRegion = async (regionData) => {
    try {
      const res = await addPiiRegion(activeJobId, regionData);
      setPiiRegions((prev) => [...prev, res.data.data || res.data]);
      sendAreaChange?.(pageAreaId, { type: 'regions' });
    } catch {
      await showAlert('영역 추가에 실패했습니다.');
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
      const ok = await showConfirm('검수를 시작하시겠습니까?');
      if (!ok) return;
      try {
        await assignReviewer(id, user.id);
        setDocData((prev) => ({ ...prev, status: 'reviewing' }));
        setIsReviewMode(true);
      } catch {
        await showAlert('검수 시작에 실패했습니다.');
      }
      return;
    }
    await showAlert('검수를 시작할 수 없는 상태입니다.');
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
    sendCursorMove,
    lockArea,
    unlockArea,
    sendAreaChange,
    isAreaLocked,
    getLockedBy,
  } = useCollaboration(id, {
    onAreaChanged: (areaId, changes) => {
      if (changes?.type === 'masking') setMaskingType(changes.maskingType);
      if (areaId === 'masking' || areaId === `page:${currentPage}`) {
        setRegionsVersion((v) => v + 1);
      }
    },
  }) ?? {};

  const pageAreaId = `page:${currentPage}`;
  const isCurrentPageLocked = isAreaLocked?.(pageAreaId);
  const lockedBy = getLockedBy?.(pageAreaId);

  useEffect(() => {
    if (isReviewMode) lockArea?.(pageAreaId);
    else unlockArea?.(pageAreaId);
    return () => unlockArea?.(pageAreaId);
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
        collaborators={users}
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
            onModeChange={handleModeChange}
            onPrevPage={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            onNextPage={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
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
            onMaskingChange={handleMaskingChange}
            onSubmitted={() => {
              selfSubmittedRef.current = true;
            }}
            currentPage={currentPage}
            isLocked={isCurrentPageLocked}
            docStatus={docData?.status}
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
  display: flex;
  flex-direction: row;
  align-items: center;
  position: relative;
  overflow: hidden;
  padding: 1.5rem;
  gap: 1.5rem;
`;

const WorkSpace = styled.div`
  background-color: rgba(47, 61, 85, 0.6);
  box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
  width: 100%;
  height: 100%;
  overflow: auto;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: ${(props) => (props.$isPanning ? 'grab' : 'default')};
  user-select: ${(props) => (props.$isPanning ? 'none' : 'auto')};
  &:active {
    cursor: ${(props) => (props.$isPanning ? 'grabbing' : 'default')};
  }
`;

const DocumentWrapper = styled.div`
  transform: scale(${(props) => props.$scale});
  transform-origin: center center;
  transition: transform 0.1s ease-out;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
  margin-top: 5rem;
  /* margin: 2rem auto; */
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
