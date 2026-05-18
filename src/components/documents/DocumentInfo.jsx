import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import Button from '../Button';
import CloseIcon from '../../assets/icon_close.svg';
import EmptyBookmark from '../../assets/icon_bookmark.svg';
import Bookmarked from '../../assets/icon_bookmarked.svg';
import {
  updateDocument,
  assignReviewer,
  getReviewProgress,
} from '../../api/documents';
import { useSelector } from 'react-redux';
// 조직 관련 api 필요

const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
};

function DocumentInfo({
  isOpen,
  onClose,
  docInfo,
  onOpenDoc,
  onDownload,
  onDelete,
  onFavorite,
  onRename,
  onAssignReviewer,
}) {
  // 상태
  const [isEditing, setIsEditing] = useState(false);
  const [titleValue, setTitleValue] = useState();
  const [showAssignMsg, setShowAssignMsg] = useState(false); // 검수 시작 여부
  const user = useSelector((state) => state.auth.user);
  const [isAssigning, setIsAssigning] = useState(false);
  const [reviewProgress, setReviewProgress] = useState(null);

  
  // 핸들러
  const handleTitleClick = () => {
    setTitleValue(docInfo.title || '');
    setIsEditing(true);
  };
  
  const handleTitleSubmit = async () => {
    if (titleValue.trim() && titleValue.trim() !== docInfo.title) {
      try {
        await updateDocument(docInfo.id, { title: titleValue.trim() });
        onRename?.(docInfo.id, titleValue.trim()); // 부모에 알림
      } catch (err) {
        alert('이름 변경에 실패했습니다');
      }
    }
    setIsEditing(false);
  };
  
  // 검수자 배정 핸들러
  const handleAssignStart = async () => {
    setIsAssigning(true);
    try {
      const res = await assignReviewer(docInfo.id, user.id);
      console.log('배정 응답:', res.data);
      setShowAssignMsg(true);
    } catch (err) {
      console.error('검수 시작 실패:', err);
      alert('검수 시작에 실패했습니다.');
    } finally {
      setIsAssigning(false);
    }
  };
  
  // 진행률
  useEffect(() => {
    if (!isOpen || !docInfo.id) return;
    if (!['reviewing', 'approved', 'rejected'].includes(docInfo.status)) return;
    const fetchProgress = async () => {
      try {
        const res = await getReviewProgress(docInfo.id);
        setReviewProgress(res.data);
      } catch (err) {
        console.error('검수 진행률 로드 실패: ', err);
      }
    }; fetchProgress();
  }, [isOpen, docInfo.id]);
  
  if (!isOpen) return null;

  return (
    <ModalOverlay onClick={onClose}>
      <ModalContainer onClick={(e) => e.stopPropagation()}>
        <CloseButton onClick={onClose}>
          <img src={CloseIcon} alt="닫기" />
        </CloseButton>

        <ModalContent>
          <div className="modal-top">
            <DocThumbnail
              src={
                docInfo.pages?.[0]?.image_key
                  ? `http://localhost:9000/documents/${docInfo.pages[0].image_key}`
                  : null
              }
            />
            <div className="info-text">
              <div className="title-row">
                <BookmarkBtn $active={docInfo.is_favorite} onClick={onFavorite}>
                  <img
                    src={docInfo.is_favorite ? Bookmarked : EmptyBookmark}
                    alt="즐겨찾기"
                  />
                </BookmarkBtn>
                {isEditing ? (
                  <TitleInput
                    autoFocus
                    value={titleValue}
                    onChange={(e) => setTitleValue(e.target.value)}
                    onBlur={handleTitleSubmit}
                    onKeyDown={(e) => e.key === 'Enter' && handleTitleSubmit()}
                  />
                ) : (
                  <TitleText onClick={handleTitleClick}>
                    {docInfo.title}
                  </TitleText>
                )}
              </div>

              <p>팀: {docInfo.team}</p>
              <p>공유자: {docInfo.uploaded_by_name || '관리자'}</p>
              <p>생성일: {formatDate(docInfo.created_at)}</p>
              <p>수정일: {formatDate(docInfo.updated_at)}</p>

              <ButtonGroup>
                <ActionButton
                  borderRadius="0.5rem"
                  $primary
                  onClick={onOpenDoc}
                >
                  문서 열기
                </ActionButton>
                <ActionButton borderRadius="0.5rem" onClick={onDownload}>
                  내보내기
                </ActionButton>
                <ActionButton borderRadius="0.5rem" $danger onClick={onDelete}>
                  삭제
                </ActionButton>
              </ButtonGroup>
            </div>
          </div>
          <Divider />
          <ProgressSection>
            <StatusRow>
              <StatusDot $status={docInfo.status} />
              <StatusText $status={docInfo.status}>
                {docInfo.status === 'pending'
                  ? '검수 대기'
                  : docInfo.status === 'detecting'
                    ? '탐지 중'
                    : docInfo.status === 'detected'
                      ? '탐지 완료'
                      : docInfo.status === 'reviewing'
                        ? '검수 중'
                        : docInfo.status === 'approved'
                          ? '검수 완료'
                          : docInfo.status === 'rejected'
                            ? '반려'
                            : '-'}
              </StatusText>
              {/* 탐지 완료 뜨면 검수자 배정 버튼 뜨도록 하기 동시에 검수 시작 */}
              {docInfo.status === 'detected' && (
                <AssignWrapper>
                  <AssignBtn onClick={handleAssignStart} disabled={isAssigning}>
                    {isAssigning ? '배정 중...' : '검수 시작'}
                  </AssignBtn>
                  {showAssignMsg && (
                    <AssignSub>검수 시작. 검수자를 배정합니다</AssignSub>
                  )}
                </AssignWrapper>
              )}
            </StatusRow>
            {['reviewing', 'approved', 'rejected'].includes(docInfo.status) && (
              <>
                <ProgressLabel>
                  ● 검수 진행률: {reviewProgress?.progress_percent ?? 0}%
                </ProgressLabel>
                <ProgressBarContainer>
                  <ProgressBar $width={reviewProgress?.progress_percent || 0} />
                </ProgressBarContainer>
              </>
            )}
          </ProgressSection>
        </ModalContent>
      </ModalContainer>
    </ModalOverlay>
  );
}

export default DocumentInfo;

// --- 스타일 정의 ---

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: #0f172ab2;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
`;

const ModalContainer = styled.div`
  background-color: #fafaf8;
  width: 52rem;
  padding: 2rem;
  position: relative;
`;

const CloseButton = styled.button`
  position: absolute;
  top: 2.5rem;
  right: 2.5rem;
  background: none;
  border: none;
  cursor: pointer;
  img {
    width: 3rem;
    opacity: 1;
  }
`;

const ModalContent = styled.div`
  .modal-top {
    display: flex;
    gap: 1rem;
    align-items: stretch;
    padding-bottom: 1rem;
    padding-top: 1rem;
  }

  .info-text {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    flex: 1;
    gap: 0.3rem;
    color: #0f172a;
    font-size: 1.3rem;
    font-weight: 300;

    .title-row {
      margin-bottom: auto;
      display: flex;
      align-items: center;
      gap: 0.2rem;
      padding-top: 1rem;
    }
  }
  p {
    margin: 0.3rem 0;
  }
`;
const statusColors = {
  pending: '#94a3b8',
  detecting: '#f59e0b',
  detected: '#3b82f6',
  reviewing: '#8b5cf6',
  approved: '#22c55e',
  rejected: '#ef4444',
};

const StatusRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
`;

const StatusDot = styled.span`
  width: 0.8rem;
  height: 0.8rem;
  border-radius: 50%;
  flex-shrink: 0;
  background-color: ${(props) => statusColors[props.$status] || '#94a3b8'};
`;

const StatusText = styled.span`
  font-size: 1.2rem;
  font-weight: 300;
  color: ${(props) => statusColors[props.$status] || '#94a3b8'};
`;

const DocThumbnail = styled.div`
  width: 13.5rem;
  aspect-ratio: 3/4;
  background: rgba(117, 132, 156, 0.5);
  box-shadow: 4px 4px 4px 0 rgba(0, 0, 0, 0.5);
  flex-shrink: 0;
  overflow: hidden;
  background-image: ${(props) => (props.src ? `url(${props.src})` : 'none')};
  background-size: cover;
  background-position: top center;
`;

const TitleText = styled.h3`
  font-size: 2rem;
  color: #0f172a;
  margin: 0;
  font-weight: 300;
  cursor: pointer;
  position: relative;
  display: inline-block;
  white-space: nowrap;

  &::after {
    content: '';
    position: absolute;
    bottom: -2px;
    left: 0;
    width: 0;
    height: 1px;
    background: rgba(15, 23, 42, 0.6);
    transition: width 0.3s ease;
  }

  &:hover::after {
    width: 100%;
  }
`;

const TitleInput = styled.input`
  font-size: 2rem;
  font-weight: 300;
  font-family: 'GMarket Sans';
  color: #0f172a;
  border: none;
  border-bottom: 1px solid #0f172a;
  outline: none;
  background: transparent;
  width: 100%;
`;

const BookmarkBtn = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  flex-shrink: 0;
  width: 2rem;
  height: 2rem;
  img {
    width: 1.5rem;
    transition: transform 0.2s;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-bottom: -0.3rem;
`;

const ActionButton = styled(Button)`
  flex: 1;
  font-size: 1.3rem;
  font-weight: 300;
  cursor: pointer;
  ${(props) =>
    props.$danger &&
    `
    background-color: #ef4444;
    color: white;
  `}
`;

const Divider = styled.div`
  width: 100%;
  height: 1px;
  background-color: #0f172a99;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.25));
`;

const AssignWrapper = styled.div`
  margin-left: auto;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.4rem;
`;

const AssignBtn = styled.button`
  background: #1a61c4;
  color: white;
  border: none;
  border-radius: 0.5rem;
  padding: 0.5rem 1.2rem;
  font-size: 1.2rem;
  font-weight: 300;
  font-family: 'GMarket Sans';
  cursor: pointer;
  transition: background 0.2s;
  &:hover {
    background: #1450a3;
  }
`;

const AssignSub = styled.span`
  font-size: 1rem;
  color: #94a3b8;
  font-weight: 300;
`;

const ProgressSection = styled.div`
  padding-top: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const ProgressLabel = styled.div`
  font-size: 1.2rem;
  color: #0f172a;
  font-weight: 300;
  margin-bottom: 1rem;
`;

const ProgressBarContainer = styled.div`
  width: 100%;
  height: 0.4rem;
  background-color: #f1f5f9;
  border-radius: 1rem;
  overflow: hidden;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.1);
`;

const ProgressBar = styled.div`
  width: ${(props) => props.$width}%;
  height: 100%;
  background: #1a61c4;
  border-radius: 10rem;
  transition: width 0.5s ease-out;
`;
