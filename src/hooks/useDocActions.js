import { useState } from 'react';
import { useDialog } from '../context/DialogContext';
import {
  deleteDocument,
  updateDocument,
  getDocumentDownloadUrl,
  requestExport,
  getExportDownloadUrl,
} from '../api/documents';

export function useDocActions(initialDocs = []) {
  const {showAlert, showConfirm} = useDialog();
  const [documents, setDocuments] = useState(initialDocs);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDocClick = async (doc) => {
    try {
      const res = await getDocument(doc.id);
      setSelectedDoc(res.data ?? doc);
    } catch {
      setSelectedDoc(doc);
    }
    setIsModalOpen(true);
  };

  const handleRename = (docId, newTitle) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, title: newTitle } : d)),
    );
    setSelectedDoc((prev) => ({ ...prev, title: newTitle }));
  };

  const handleDelete = async () => {
    const ok = await showConfirm('문서를 휴지통으로 이동하시겠습니까?');
    if (!ok) return;
    try {
      await deleteDocument(selectedDoc.id);
      setDocuments((prev) => prev.filter((d) => d.id !== selectedDoc.id));
      setIsModalOpen(false);
    } catch {
      await showAlert('문서 삭제에 실패했습니다.');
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
    } catch {
      await showAlert('즐겨찾기 변경에 실패했습니다.');
    }
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      if (selectedDoc.status === 'approved') {
        const exportRes = await requestExport(selectedDoc.id, 'pdf');
        const jobId = exportRes.data?.job_id ?? exportRes.data?.id;
        if (!jobId) throw new Error('job_id 없음');

        let downloadUrl = null;
        for (let i = 0; i < 10; i++) {
          await new Promise((r) => setTimeout(r, 2000));
          const dlRes = await getExportDownloadUrl(jobId);
          if (dlRes.data?.download_url) {
            downloadUrl = dlRes.data.download_url;
            break;
          }
        }
        if (!downloadUrl) throw new Error('다운로드 URL 없음');
        window.open(downloadUrl, '_blank');
      } else {
        const res = await getDocumentDownloadUrl(selectedDoc.id);
        window.open(res.data.url || res.data.download_url, '_blank');
      }
    } catch (err) {
      await showAlert(
        err.response?.data?.message || '문서 내보내기에 실패했습니다.',
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return {
    documents,
    setDocuments,
    selectedDoc,
    isModalOpen,
    setIsModalOpen,
    isDownloading,
    handleDocClick,
    handleRename,
    handleDelete,
    handleFavorite,
    handleDownload,
  };
}
