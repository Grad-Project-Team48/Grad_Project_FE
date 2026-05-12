// pages/review/MyReviews.jsx
import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import DocumentInfo from '../../components/DocumentInfo';
import {
  getMyReviews,
  deleteDocument,
  updateDocument,
  getDocumentDownloadUrl,
} from '../../api/documents';


const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

function MyReviews() {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);

  useEffect(() => {
    const fetchMyReviews = async () => {
      try {
        const res = await getMyReviews();
        console.log('내 검수 목록:', res.data);
        setDocuments(res.data || []);
      } catch (err) {
        console.error('검수 목록 불러오기 실패:', err);
        setDocuments([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMyReviews();
  }, []);

  const handleDocClick = (doc) => {
    setSelectedDoc({
      ...doc,
      progress: doc.progress ?? 0,
    });
    setIsModalOpen(true);
  };

  const handleRename = (docId, newTitle) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, title: newTitle } : d)),
    );
    setSelectedDoc((prev) => ({ ...prev, title: newTitle }));
  };

  const handleDelete = async () => {
    if (!window.confirm('문서를 휴지통으로 이동하시겠습니까?')) return;
    try {
      await deleteDocument(selectedDoc.id);
      setDocuments((prev) => prev.filter((d) => d.id !== selectedDoc.id));
      setIsModalOpen(false);
    } catch (err) {
      alert('삭제에 실패했습니다.');
    }
  };

  const handleFavorite = async () => {
    try {
      const newStatus = !selectedDoc.is_favorite;
      await updateDocument(selectedDoc.id, { is_favorite: newStatus });
      setSelectedDoc({ ...selectedDoc, is_favorite: newStatus });
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === selectedDoc.id ? { ...d, is_favorite: newStatus } : d,
        ),
      );
    } catch (err) {
      alert('즐겨찾기 변경에 실패했습니다.');
    }
  };

  const handleDownload = async () => {
    try {
      const res = await getDocumentDownloadUrl(selectedDoc.id);
      window.open(res.data.url, '_blank');
    } catch (err) {
      alert('다운로드에 실패했습니다.');
    }
  };

  return (
    <Container>
      <SectionHeader>
        <Title>내 검수 목록</Title>
      </SectionHeader>

      <DocumentGrid>
        {isLoading && <StatusMsg>불러오는 중...</StatusMsg>}
        {!isLoading && documents.length === 0 && (
          <StatusMsg>검수할 문서가 없습니다.</StatusMsg>
        )}
        {!isLoading &&
          documents.map((doc) => (
            <DocumentCard key={doc.id} onClick={() => handleDocClick(doc)}>
              <DocThumbnail />
              <DocInfo>
                <span className="name">{doc.title}</span>
                <span className="date">{formatDate(doc.updated_at)}</span>
              </DocInfo>
            </DocumentCard>
          ))}
      </DocumentGrid>

      <DocumentInfo
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        docInfo={selectedDoc || {}}
        onOpenDoc={() => navigate(`/viewer/${selectedDoc?.id}`)}
        onDownload={handleDownload}
        onDelete={handleDelete}
        onFavorite={handleFavorite}
        onRename={handleRename}
      />
    </Container>
  );
}

export default MyReviews;

// --- 스타일 ---

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 0 2rem 2rem 2rem;
  height: calc(100vh - 13rem);
  background-color: #fff;
  overflow: hidden;
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 1.5rem;
  width: 100%;
  max-width: 100.2rem;
`;

const Title = styled.h2`
  color: #0f172a;
  font-size: 2rem;
  font-weight: 300;
  margin: 0;
`;

const DocumentGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(13.5rem, 1fr));
  gap: 3.5rem;
  overflow-y: auto;
  padding: 3rem;
  width: 100%;
  max-width: 100.2rem;
  height: 100%;
  background: rgba(117, 132, 156, 0.03);
  box-shadow: 2px 2px 4px 0 rgba(0, 0, 0, 0.5);
  border-radius: 0.5rem;

  &::-webkit-scrollbar {
    width: 0.6rem;
    background: rgba(117, 132, 156, 0.2);
  }
  &::-webkit-scrollbar-thumb {
    border-radius: 100rem;
    background: rgba(117, 132, 156, 0.5);
  }
`;

const StatusMsg = styled.span`
  grid-column: 1 / -1;
  text-align: center;
  margin-top: 10rem;
  font-size: 2rem;
  font-weight: 300;
  color: #94a3b8;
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
