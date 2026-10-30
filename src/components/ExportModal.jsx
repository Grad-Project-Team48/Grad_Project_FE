import React, { useState } from 'react';
import styled from 'styled-components';
import CloseIcon from '../assets/icon_close.svg';
import { useDialog } from '../context/DialogContext';
import {
  requestExport,
  getExportJob,
  getExportDownloadUrl,
} from '../api/documents';

function ExportModal({ isOpen, onClose, docId }) {
  const [exportFormat, setExportFormat] = useState('pdf');
  const [isExporting, setIsExporting] = useState(false);
  const [status, setStatus] = useState('');
  const { showAlert } = useDialog();
  if (!isOpen) return null;

  const handleExport = async () => {
    setIsExporting(true);
    setStatus('내보내기 요청 중...');
    try {
      const exportRes = await requestExport(docId, exportFormat);
      const jobId = exportRes.data?.id ?? exportRes.data?.job_id;
      if (!jobId) throw new Error('job_id 없음');

      setStatus('처리 중...');

      let downloadUrl = null;
      for (let i = 0; i < 15; i++) {
        await new Promise((r) => setTimeout(r, 2000));
        const jobRes = await getExportJob(jobId);
        if (jobRes.data?.status === 'done') {
          const dlRes = await getExportDownloadUrl(jobId);
          downloadUrl = dlRes.data?.url;
          break;
        }
      }

      if (!downloadUrl) throw new Error('다운로드 URL 없음');
      window.open(downloadUrl, '_blank');
      setStatus('완료!');
      setTimeout(() => onClose(), 1000);
    } catch (err) {
      await showAlert(
        err.response?.data?.message ||
          '문서 내보내기에 실패했습니다. 다시 시도해 주세요.',
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Overlay onClick={onClose}>
      <Modal onClick={(e) => e.stopPropagation()}>
        <CloseBtn onClick={onClose}>
          <img src={CloseIcon} alt="닫기" />
        </CloseBtn>
        <Title>문서 내보내기</Title>
        <Desc>내보낼 형식을 선택하세요.</Desc>

        <FormatRow>
          {[
            { value: 'pdf', label: 'PDF' },
            { value: 'image', label: '이미지 (ZIP)' },
          ].map((f) => (
            <FormatBtn
              key={f.value}
              $active={exportFormat === f.value}
              onClick={() => setExportFormat(f.value)}
              disabled={isExporting}
            >
              {f.label}
            </FormatBtn>
          ))}
        </FormatRow>

        <ExportBtn onClick={handleExport} disabled={isExporting}>
          {isExporting ? '처리 중' : '내보내기'}
        </ExportBtn>

        {/* {status && <StatusMsg $isDone={status === '완료!'}>{status}</StatusMsg>} */}
      </Modal>
    </Overlay>
  );
}

export default ExportModal;

const Overlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: #0f172ab2;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;
`;

const Modal = styled.div`
  background: #fafaf8;
  width: 36rem;
  padding: 2rem;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const CloseBtn = styled.button`
  position: absolute;
  top: 2.5rem;
  right: 2.5rem;
  background: none;
  border: none;
  cursor: pointer;
  img {
    width: 3rem;
  }
`;

const Title = styled.h2`
  font-size: 2rem;
  font-weight: 300;
  color: #0f172a;
  margin: 0;
`;

const Desc = styled.p`
  font-size: 1.3rem;
  font-weight: 300;
  color: #64748b;
  margin: 0;
`;

const FormatRow = styled.div`
  display: flex;
  gap: 1rem;
`;

const FormatBtn = styled.button`
  flex: 1;
  padding: 1rem;
  border: 1px solid
    ${(props) => (props.$active ? '#1a61c4' : 'rgba(15,23,42,0.2)')};
  border-radius: 0.5rem;
  background: ${(props) =>
    props.$active ? 'rgba(26, 97, 196, 0.1)' : 'transparent'};
  color: ${(props) => (props.$active ? '#1a61c4' : '#0f172a')};
  font-size: 1.4rem;
  font-family: 'GMarket Sans';
  font-weight: 300;
  cursor: ${(props) => (props.disabled ? 'not-allowed' : 'pointer')};
  transition: all 0.2s;
  &:hover:not(:disabled) {
    background: rgba(26, 97, 196, 0.08);
  }
`;

const ExportBtn = styled.button`
  padding: 1.2rem;
  background: ${(props) => (props.disabled ? '#e2e8f0' : '#2f3d55')};
  color: ${(props) => (props.disabled ? '#94a3b8' : '#fafaf8')};
  border: none;
  border-radius: 0.5rem;
  font-size: 1.4rem;
  font-family: 'GMarket Sans';
  font-weight: 300;
  cursor: ${(props) => (props.disabled ? 'not-allowed' : 'pointer')};
  transition: all 0.2s;
  &:hover:not(:disabled) {
    background: #1e2d42;
  }
`;

const StatusMsg = styled.p`
  font-size: 1.2rem;
  font-weight: 300;
  text-align: center;
  color: ${(props) => (props.$isDone ? '#22c55e' : '#64748b')};
  margin: 0;
`;
