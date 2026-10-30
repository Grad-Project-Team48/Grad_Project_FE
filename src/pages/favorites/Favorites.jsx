import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import DocumentInfo from '../../components/documents/DocumentInfo';
import DocumentCard from '../../components/documents/DocumentCard';
import DocumentGrid from '../../components/documents/DocumentGrid';
import { useDocActions } from '../../hooks/useDocActions';
import { getFavoriteDocuments } from '../../api/documents';

function Favorites() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);

  const {
    documents, setDocuments,
    selectedDoc, isModalOpen, setIsModalOpen,
    handleDocClick, handleRename, handleDelete, handleFavorite, handleDownload,
  } = useDocActions();

  const fetchDocs = async () => {
    try {
      const res = await getFavoriteDocuments();
      setDocuments(res.data ?? []);
    } catch {
      setDocuments([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  return (
    <Container>
      <SectionHeader>
        <Title>즐겨찾기</Title>
      </SectionHeader>

      <DocumentGrid>
        {isLoading && <StatusMsg>불러오는 중...</StatusMsg>}
        {!isLoading && documents.length === 0 && <StatusMsg>즐겨찾기한 문서가 없습니다.</StatusMsg>}
        {!isLoading && documents.map((doc) => (
          <DocumentCard
            key={doc.id}
            doc={doc}
            onClick={() => handleDocClick(doc)}
            subText={doc.organization_name}
          />
        ))}
      </DocumentGrid>

      <DocumentInfo
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          fetchDocs();
        }}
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

export default Favorites;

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

const StatusMsg = styled.span`
  grid-column: 1 / -1;
  text-align: center;
  margin-top: 10rem;
  font-size: 2rem;
  font-weight: 300;
  color: #94a3b8;
`;