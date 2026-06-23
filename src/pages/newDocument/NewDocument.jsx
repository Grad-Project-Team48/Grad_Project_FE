import React, { useState, useCallback } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import UploadIcon from '../../assets/icon_plus.svg';
import { uploadDocument } from '../../api/documents';
import { useDialog } from '../../context/DialogContext';

function NewDocument() {
  const navigate = useNavigate();
  const {showAlert} = useDialog();
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  // 업로드 완료 후 서버에서 받은 데이터 저장
  const [uploadedData, setUploadedData] = useState(null);

  // 드래그 이벤트 핸들러
  const onDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const onDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const onDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const onDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      setSelectedFile(files[0]);
    }
  }, []);

  const onFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  // 업로드 핸들러
  const handleUpload = async () => {
    if (!selectedFile) return;

    try {
      setIsUploading(true);

      const formData = new FormData();
      formData.append('title', selectedFile.name.replace(/.pdf$/i, ''));
      formData.append('file', selectedFile);

      const response = await uploadDocument(formData);

      if (response) {
        await showAlert('문서 업로드가 완료되었습니다.');
        navigate('/dashboard');
      }
    } catch (error) {
      await showAlert('업로드 중 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <UploadContainer>
      <header>새 문서 업로드</header>

      <UploadBox
        $isDragging={isDragging}
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
        onDragOver={onDragOver}
        onDrop={onDrop}
      >
        <input type="file" id="file-upload" onChange={onFileChange} hidden />
        <label htmlFor="file-upload">
          <div className="upload-content">
            <img src={UploadIcon} alt="upload" />
            {selectedFile ? (
              <FileName>{selectedFile.name}</FileName>
            ) : (
              <span className="placeholder">파일 선택/끌어다 놓기</span>
            )}
          </div>
        </label>
      </UploadBox>

      <ActionGroup>
        <CancelBtn onClick={() => navigate(-1)} disabled={isUploading}>
          취소
        </CancelBtn>
        <UploadBtn
          disabled={!selectedFile || isUploading}
          onClick={handleUpload}
        >
          {isUploading ? '업로드 중...' : '업로드 시작'}
        </UploadBtn>
      </ActionGroup>
    </UploadContainer>
  );
}

export default NewDocument;

// --- 스타일 정의 ---

const UploadContainer = styled.div`
display: flex;
  flex-direction: column;
  padding: 0 2rem 2rem 2rem;
  height: calc(100vh - 13rem);
  background-color: #fff;

  max-width: 80rem;
  margin: 4rem auto;
  display: flex;
  flex-direction: column;
  gap: 3rem;

  header {
    font-size: 2rem;
    font-weight: 300;
    color: #0f172a;
  }
`;

const UploadBox = styled.div`
  width: 100%;
  height: 40rem;
  background-color: ${(props) =>
    props.$isDragging
      ? 'rgba(117, 132, 156, 0.4)'
      : 'rgba(117, 132, 156, 0.3)'};
  box-shadow: 4px 4px 4px 0 rgba(0, 0, 0, 0.5);
  transition: all 0.2s ease;

  label {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .upload-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2rem;

    img {
      width: 6rem;
      opacity: 0.3;
    }
    .placeholder {
      font-size: 1.6rem;
      font-weight: 300;
      color: #0f172a;
    }
  }

  &:hover {
    background-color: rgba(117, 132, 156, 0.4);
  }
`;

const FileName = styled.div`
  font-size: 1.6rem;
  font-weight: 300;
  color: #0f172a;
  background: #fff;
  padding: 1rem 3rem;
  border-radius: 0.5rem;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05);
`;

const ActionGroup = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 1.5rem;
`;

const CancelBtn = styled.button`
  padding: 1.2rem 3rem;
  font-size: 1.6rem;
  background: none;
  border: 1px solid #cbd5e1;
  border-radius: 0.5rem;
  color: #64748b;
  cursor: pointer;
  &:hover {
    background: #f1f5f9;
  }
`;

const UploadBtn = styled.button`
  padding: 1.2rem 4rem;
  font-size: 1.6rem;
  background-color: #1e293b;
  color: #fff;
  border: none;
  border-radius: 0.5rem;
  cursor: pointer;

  &:disabled {
    background-color: #cbd5e1;
    cursor: not-allowed;
  }

  &:not(:disabled):hover {
    background-color: #0f172a;
  }
`;
