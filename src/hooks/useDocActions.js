import { useState } from 'react';
import {
  deleteDocument,
  updateDocument,
  getDocumentDownloadUrl,
} from '../api/documents';

export function useDocActions(initialDocs = []) {
  const [documents, setDocuments] = useState(initialDocs);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 문서 카드 클릭 핸들러
  const handleDocClick = (doc) => {
    setSelectedDoc({ ...doc, progress: doc.progress ?? 0 });
    setIsModalOpen(true);
  };

  // 문서 이름 바꾸기 핸들러
  const handleRename = (docId, newTitle) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, title: newTitle } : d)),
    );
    setSelectedDoc((prev) => ({ ...prev, title: newTitle }));
  };

  // 문서 휴지통으로 이동 핸들러
  const handleDelete = async () => {
    if (!window.confirm('문서를 휴지통으로 이동하시겠습니까?')) return;
    try {
      await deleteDocument(selectedDoc.id);
      setDocuments((prev) => prev.filter((d) => d.id !== selectedDoc.id));
      setIsModalOpen(false);
    } catch {
      alert('문서 삭제에 실패했습니다.');
    }
  };

  // 문서 즐겨찾기 핸들러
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
    } catch {
      alert('즐겨찾기 변경에 실패했습니다.');
    }
  };

  // 문서 내보내기 핸들러
  const handleDownload = async () => {
    try {
      const res = await getDocumentDownloadUrl(selectedDoc.id);
      window.open(res.data.url, '_blank');
    } catch {
      alert('문서 내보내기에 실패했습니다.');
    }
  };

  return {
    documents,
    setDocuments,
    selectedDoc,
    isModalOpen,
    setIsModalOpen,
    handleDocClick,
    handleRename,
    handleDelete,
    handleFavorite,
    handleDownload,
  };
}
