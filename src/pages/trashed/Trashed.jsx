import React, { useState, useEffect, useCallback, useRef } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import useOutsideClick from '../../hooks/useOutsideClick';
import TrashedDocInfo from './components/TrashedDocInfo';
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

//   휴지통 목록 불러오기 api
    const fetchTrashed = useCallback(async () => {
      setIsLoading(true);
      try {
        const data = await getTrash();
        const result = response?.data || response;
        setDocuments(Array.isArray(result) ? result : []);
      } catch (error) {
        console.error('데이터를 불러오는데 실패했습니다.', error);
        setDocuments([]);
      } finally {
        setIsLoading(false);
      }
    }, []);
    

//   const fetchTrashed = useCallback(async () => {
//     setIsLoading(true);
//     try {
//       // API 호출 대신 임시 데이터를 넣습니다.
//       const mockData = [
//         {
//           id: 1,
//           name: '개인정보 처리 방침_v1.pdf',
//           title: '이건 타이틀 필드',
//           deleted_at: '2026-04-10T10:00:00Z', // 약 3일 전 삭제 (D-27 예상)
//           team: '법무팀',
//           owner: '김철수',
//         },
//         {
//           id: 2,
//           name: '프로젝트 기획서 최종.docx',
//           deleted_at: '2026-03-20T15:30:00Z', // 약 24일 전 삭제 (D-6 예상)
//           team: '기획 1팀',
//           owner: '이영희',
//         },
//         {
//           id: 3,
//           name: '테스트용 문서',
//           deleted_at: new Date().toISOString(), // 방금 삭제 (D-30 예상)
//           team: '개발팀',
//           owner: '나',
//         },
//       ];
    //   setTimeout(() => {
    //     setDocuments(mockData);
    //     setIsLoading(false);
    //   }, 500); // 실제 로딩 느낌을 주려고 0.5초 딜레이 추가
    // } catch (error) {
    //   console.error('데이터 로드 실패:', error);
    //   setIsLoading(false);
    // }
//   }, []);


  // useeffect 에서 따로 빼놔야 복구시키고 목록갱신할수있음
  useEffect(() => {
    fetchTrashed();
  }, []);

  const handleDocClick = (doc) => {
    setSelectedDoc(doc);
    setIsModalOpen(true);
  };

  // 영구 삭제까지 남은 시간 계산
  const getRemainingDays = (deletedAt) => {
    if (!deletedAt) return '30일 남음';
    const deleteDate = new Date(deletedAt);
    const expireDate = new Date(deleteDate);
    expireDate.setDate(deleteDate.getDate() + 30);

    const today = new Date();
    const diffTime = expireDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return `${diffDays}일`;
  };

  // 복구
  const handleRestore = async (id) => {
    if (window.confirm('문서를 복구하시겠습니까?')) {
      try {
        await restoreDocument(id);
        setIsModalOpen(false);
        fetchTrashed(); // 목록 갱신
      } catch (err) {
        alert('복구 중 오류가 발생했습니다.');
      }
    }
  };

  const handlePermanentDelete = async (id) => {
    if (window.confirm('문서가 영구적으로 삭제됩니다. 계속하시겠습니까?')) {
      try {
        await permanentDeleteDocument(id);
        setIsModalOpen(false);
        fetchTrashed(); // 목록 갱신
      } catch (err) {
        alert('삭제 중 오류가 발생했습니다.');
      }
    }
  };

  return (
    <>
      <TrashedContainer>
        <SectionHeader>
          <Title>휴지통</Title>
          <TrashedMsg>
            삭제된 문서는 30일 이후 영구적으로 삭제됩니다.
          </TrashedMsg>
        </SectionHeader>

        <TrashedGrid>
          {isLoading ? (
            <StatusMsg>불러오는 중...</StatusMsg>
          ) : documents.length === 0 ? (
            <StatusMsg>휴지통이 비어있습니다.</StatusMsg>
          ) : (
            documents.map((doc) => (
              <DocumentCard key={doc.id} onClick={() => handleDocClick(doc)}>
                <DocThumbnail />
                <DocInfo>
                  <span className="name">{doc.name ?? doc.title}</span>
                  {/* 삭제되기까지 남은 일수 */}
                  <span className="expire-date">
                    {getRemainingDays(doc.deleted_at)}
                  </span>
                </DocInfo>
              </DocumentCard>
            ))
          )}
        </TrashedGrid>

        {/* 모달 */}
        <TrashedDocInfo
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          docInfo={selectedDoc || {}}
          onRestore={() => handleRestore(selectedDoc?.id)}
          onDelete={() => handlePermanentDelete(selectedDoc?.id)}
        />
      </TrashedContainer>
    </>
  );
}
export default Trashed;

// 스타일 정의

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

const TrashedGrid = styled.div`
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
    box-shadow: 2px 2px 4px 0 rgba(0, 0, 0, 0.5);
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
  .expire-date {
    font-size: 1.2rem;
    color: #94a3b8;
  }
`;
