import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useParams, useNavigate } from 'react-router-dom';
import DocHeader from './components/DocHeader';
import {
  getDocument,
  updateDocument,
  deleteDocument,
  getDocumentDownloadUrl,
} from '../../api/documents';

function DocumentViewer() {
  const { id } = useParams(); // URL/:id
  const navigate = useNavigate();

  // --- 상태 관리 ---
  //   const [docData, setDocData] = useState(null);
  // 임시 변경
  const [docData, setDocData] = useState({
    title: '불러오는 중...',
    is_favorite: false,
    total_pages: 10,
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  // 테스트 위해 로딩 해제
  //   const [loading, setLoading] = useState(true);

  // --- 1. 문서 데이터 불러오기 ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        // setLoading(true); // 로딩 화면 해제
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

  // 임시 페이지 배열 (실제 데이터가 오면 docData.total_pages 등으로 대체)
  const totalPages = docData?.total_pages || 10;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  //   if (loading) return <LoadingScreen>데이터를 불러오는 중...</LoadingScreen>; // 로딩 해제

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
              <div className="thumb-box" />
              <div className="page-num">{page}</div>
              {/* 북마크 로직이 아래에 추가 */}
            </ThumbnailWrapper>
          ))}
        </Sidebar>

        <ViewerContent>
          <DocumentWrapper>
            <PageCanvas>
              {/* 실제 문서는 docData.file_url 등을 활용하여 렌더링 */}
              <div className="canvas-info">
                <h2>{docData?.title}</h2>
                <p>
                  {currentPage} / {totalPages} Page
                </p>
              </div>
            </PageCanvas>
            <PageIndicator>
              {currentPage} / {totalPages}
            </PageIndicator>
          </DocumentWrapper>
        </ViewerContent>

        <RightToolbar />
      </MainBody>
    </ViewerContainer>
  );
}

export default DocumentViewer;

// --- Styles ---

const ViewerContainer = styled.div`
  display: flex;
  flex-direction: column;
  width: 100vw;
  height: 100vh;
  background-color: #fff;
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

const MainBody = styled.div`
  display: flex;
  flex: 1;
  overflow: hidden;
`;

const Sidebar = styled.aside`
  width: ${(props) => (props.$isOpen ? '18rem' : '0')};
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
    background: #334155;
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
  background-color: #475569;
  display: flex;
  justify-content: center;
  padding: 3rem;
  overflow-y: auto;
`;

const DocumentWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
`;

const PageCanvas = styled.div`
  width: 70rem;
  aspect-ratio: 1 / 1.414;
  background-color: white;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  .canvas-info {
    text-align: center;
    color: #334155;
  }
`;

const PageIndicator = styled.div`
  background: rgba(15, 23, 42, 0.9);
  color: #fff;
  padding: 0.7rem 2rem;
  border-radius: 2rem;
  font-size: 1.4rem;
`;

const RightToolbar = styled.div`
  width: 5rem;
  background-color: #1e293b;
  border-left: 1px solid #334155;
`;
