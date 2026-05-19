import React, { useState, useEffect, useCallback, useRef } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import useOutsideClick from '../../hooks/useOutsideClick';
import TrashedDocInfo from './components/TrashedDocInfo';
import DocumentCard from '../../components/documents/DocumentCard';
import DocumentGrid from '../../components/documents/DocumentGrid';
import {
  getTrash,
  restoreDocument,
  permanentDeleteDocument,
} from '../../api/documents';

function Trashed() {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const modalRef = useRef(null);
  useOutsideClick(modalRef, () => setIsModalOpen(false));

  const fetchTrashed = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await getTrash();
      const result = response?.data || response;
      setDocuments(Array.isArray(result) ? result : []);
    } catch (error) {
      console.error('데이터를 불러오는데 실패했습니다.', error);
      setDocuments([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTrashed();
  }, []);

  const handleDocClick = (doc) => {
    setSelectedDoc(doc);
    setIsModalOpen(true);
  };

  const getRemainingDays = (deletedAt) => {
    if (!deletedAt) return '30일 남음';
    const deleteDate = new Date(deletedAt);
    const expireDate = new Date(deleteDate);
    expireDate.setDate(deleteDate.getDate() + 30);
    const diffDays = Math.ceil(
      (expireDate - new Date()) / (1000 * 60 * 60 * 24),
    );
    return `${diffDays}일`;
  };

  const handleRestore = async (id) => {
    if (window.confirm('문서를 복구하시겠습니까?')) {
      try {
        await restoreDocument(id);
        setIsModalOpen(false);
        fetchTrashed();
      } catch {
        alert('복구 중 오류가 발생했습니다.');
      }
    }
  };

  const handlePermanentDelete = async (id) => {
    if (window.confirm('문서가 영구적으로 삭제됩니다. 계속하시겠습니까?')) {
      try {
        await permanentDeleteDocument(id);
        setIsModalOpen(false);
        fetchTrashed();
      } catch {
        alert('삭제 중 오류가 발생했습니다.');
      }
    }
  };

  return (
    <TrashedContainer>
      <SectionHeader>
        <Title>휴지통</Title>
        <TrashedMsg>삭제된 문서는 30일 이후 영구적으로 삭제됩니다.</TrashedMsg>
      </SectionHeader>

      <DocumentGrid>
        {isLoading ? (
          <StatusMsg>불러오는 중...</StatusMsg>
        ) : documents.length === 0 ? (
          <StatusMsg>휴지통이 비어있습니다.</StatusMsg>
        ) : (
          documents.map((doc) => (
            <DocumentCard
              key={doc.id}
              doc={doc}
              onClick={() => handleDocClick(doc)}
              subText={getRemainingDays(doc.deleted_at)}
            />
          ))
        )}
      </DocumentGrid>

      <TrashedDocInfo
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        docInfo={selectedDoc || {}}
        onRestore={() => handleRestore(selectedDoc?.id)}
        onDelete={() => handlePermanentDelete(selectedDoc?.id)}
      />
    </TrashedContainer>
  );
}

export default Trashed;

const TrashedContainer = styled.div`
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
  flex-wrap: wrap;
  gap: 1rem;
`;

const Title = styled.h2`
  color: #0f172a;
  font-size: 2rem;
  font-weight: 300;
  margin: 0;
  white-space: nowrap;
`;

const TrashedMsg = styled.p`
  color: #94a3b8;
  font-size: 1.3rem;
  font-weight: 300;
  white-space: nowrap;
`;

const StatusMsg = styled.span`
  grid-column: 1 / -1;
  text-align: center;
  margin-top: 10rem;
  font-size: 2rem;
  font-weight: 300;
  color: #94a3b8;
`;
