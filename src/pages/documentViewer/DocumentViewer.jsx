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
} from '../../api/documents';

function DocumentViewer() {
  const { id } = useParams(); // URL/:id
  const navigate = useNavigate();
  const viewerRef = useRef(null);

  // --- 상태 관리 ---
  const [docData, setDocData] = useState(null);

  // 임시 데이터
  // const [docData, setDocData] = useState({
  //   title: '불러오는 중... ',
  //   total_pages: 10,
  // });

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState(1.0); // 페이지 확대/축소
  const [isSpacePressed, setIsSpacePressed] = useState(false); // 드래그 모드 상태

  // 테스트 위해 로딩 해제
  const [loading, setLoading] = useState(true);

  // --- 1. 문서 데이터 불러오기 ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true); // 로딩 화면 해제
        const response = await getDocument(id);
        if (response.data) {
          setDocData(response.data);
        }
      } catch (error) {
        console.error('문서 로드 실패:', error);
        // alert('문서를 불러올 수 없습니다.');
        // navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, navigate]);

  // --- 2. 즐겨찾기 토글 ---
  const handleToggleFavorite = async () => {
    try {
      const newStatus = !docData.is_favorite;
      await updateDocument(id, { is_favorite: newStatus });
      setDocData({ ...docData, is_favorite: newStatus });
    } catch (error) {
      console.error('즐겨찾기 수정 실패:', error);
    }
  };

  // --- 3. 문서 삭제 (휴지통) ---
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
  // 임시 페이지 배열 (실제 데이터가 오면 docData.total_pages 등으로 대체)
  const totalPages = docData?.page_count;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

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
          {pages.map((page) => (
            <ThumbnailWrapper
                key={page}
                $isCurrent={currentPage === page}
                onClick={() => setCurrentPage(page)}
              >
                <div className="thumb-box">
                  {docData?.pages && docData.pages[page - 1]?.thumbnail_url && (
                    <img src={docData.pages[page - 1].thumbnail_url} alt={`page-${page}`} />
                  )}
                </div>
                <div className="page-num">{page}</div>
              </ThumbnailWrapper>
          ))}
        </Sidebar>

        <ViewerContent
          ref={viewerRef}
          $isPanning={isSpacePressed}
          {...panEvents}
        >
          <DocumentWrapper $scale={scale}>
            <PageCanvas>
              {docData?.file_url ? (
                <img
                  src={docData.file_url}
                  alt="document-content"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                  }}
                />
              ) : (
                <div className="canvas-info">
                  <h2>{docData?.title}</h2>
                  <p>이미지를 불러오는 중입니다.</p>
                </div>
              )}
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
  color: #0f172a;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: 300;
`;

const Sidebar = styled.aside`
  width: ${(props) => (props.$isOpen ? '20rem' : '0')};
  background: rgba(47, 61, 85, 0.6);
  box-shadow: 5px 0 10px 0 rgba(0, 0, 0, 0.25);
  transition: width 0.3s ease;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: ${(props) => (props.$isOpen ? '2rem 0' : '0')};
  gap: 2rem;

  &::-webkit-scrollbar {
    background: #75849c;
    width: 1rem;
    margin-right: 0.5rem;
  }
  &::-webkit-scrollbar-thumb {
    background: #2f3d55;
    border-radius: 100rem;
  }
`;

const ThumbnailWrapper = styled.div`
  cursor: pointer;
  .thumb-box {
    width: 12rem;
    aspect-ratio: 1/1.4;
    background: #fff;
    margin-bottom: 0.5rem;
    border: 2px solid
      ${(props) => (props.$isCurrent ? '#3b82f6' : 'transparent')};
  }
  .page-num {
    color: #fff;
    font-size: 1.3rem;
    text-align: center;
  }
`;

const ViewerContent = styled.main`
  flex: 1;
  background-color: rgba(47, 61, 85, 0.6);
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

  &::-webkit-scrollbar {
    width: 1.2rem;
    height: 1.2rem;
  }
  &::-webkit-scrollbar-thumb {
    background: #2f3d55;
    border-radius: 1rem;
    border: 3px solid #75849c;
  }
`;

const DocumentWrapper = styled.div`
  /* width: 90rem;
  height: 90rem; */
  background-color: rgba(47, 61, 85, 0.6);
  transform: scale(${(props) => props.$scale});
  transform-origin: top center;
  transition: transform 0.2s ease-out;
`;

const PageCanvas = styled.div`
  width: 70rem;
  aspect-ratio: 1 / 1.414;
  background-color: #fff;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  .canvas-info {
    text-align: center;
    color: #0f172a;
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
  z-index: 100;
`;

const ZoomSection = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const ZoomText = styled.span`
  color: #0f172a;
  font-size: 1.4rem;
  min-width: 5rem;
  text-align: center;
  font-weight: 500;
`;

const Divider = styled.div`
  width: 0.1rem;
  height: 2rem;
  background-color: #cbd5e1;
`;

const PageIndicator = styled.div`
  color: #0f172a;
  font-size: 1.4rem;
  font-weight: 300;
  min-width: 6rem;
  text-align: center;
`;

const IconBtn = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 0.4rem;
  transition: all 0.2s;
  &:hover {
    background: rgba(0, 0, 0, 0.05);
  }
  img {
    width: 1.5rem;
  }
`;

const RightToolbar = styled.div`
  width: 5rem;
  background-color: #1e293b;
  border-left: 1px solid #334155;
`;
