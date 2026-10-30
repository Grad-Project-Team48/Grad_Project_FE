import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useSelector } from 'react-redux';
import { useDialog } from '../../../context/DialogContext';
import IconDrag from '../../../assets/icon_drag.svg';
import IconClick from '../../../assets/icon_click.svg';
import {
  submitReview,
  togglePageComplete,
  getReviewProgress,
} from '../../../api/documents';

function ReviewSidebar({
  isOpen,
  onToggle,
  pages,
  docId,
  activeTool,
  onToolChange,
  maskingType,
  onMaskingChange,
  currentPage,
  isLocked,
  docStatus,
  onSubmitted,
}) {
  const navigate = useNavigate();

  const [checkedPages, setCheckedPages] = useState({});
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const organization = useSelector((state) => state.auth.organization);
  const isAdmin = organization?.my_role === 'admin';
  const isCompleted = ['approved', 'rejected'].includes(docStatus);
  const { showAlert, showConfirm } = useDialog();
  const totalPages = pages?.length || 0;
  const checkedCount = Object.values(checkedPages).filter(Boolean).length;
  const progress =
    totalPages > 0 ? Math.round((checkedCount / totalPages) * 100) : 0;
  const isAllChecked = totalPages > 0 && checkedCount === totalPages;

  useEffect(() => {
    if (!docId) return;
    const fetchProgress = async () => {
      try {
        const res = await getReviewProgress(docId);
        const checked = res.data?.reviewed_page_numbers || [];
        const initial = {};
        checked.forEach((p) => {
          initial[p] = true;
        });
        setCheckedPages(initial);
      } catch (err) {
        await showAlert('진행률 로드 실패했습니다.');
      }
    };
    fetchProgress();
    const interval = setInterval(fetchProgress, 2000);
    return () => clearInterval(interval);
  }, [docId]);

  const handleCheck = async (pageNumber) => {
    if (isLocked) return;
    try {
      const res = await togglePageComplete(docId, pageNumber);
      const res2 = await getReviewProgress(docId);
      const checked = res2.data?.reviewed_page_numbers || [];
      const updated = {};
      checked.forEach((p) => {
        updated[p] = true;
      });
      setCheckedPages(updated);
    } catch (err) {
      await showAlert(err.response?.data?.message || '저장에 실패했습니다.');
    }
  };

  const handleSubmit = async (status) => {
    if (!isAllChecked) return;
    const ok = await showConfirm(
      status === 'approved' ? '승인하시겠습니까?' : '반려하시겠습니까?',
    );
    if (!ok) return;
    setIsSubmitting(true);
    try {
      await submitReview(docId, status, comment);
      onSubmitted?.();
      await showAlert(
        status === 'approved' ? '검수 완료됐습니다.' : '반려되었습니다.',
      );
      navigate('/dashboard');
    } catch {
      await showAlert('처리에 실패했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SidebarContainer $isOpen={isOpen}>
      <ToggleBtn onClick={onToggle}>{isOpen ? '›' : '‹'}</ToggleBtn>
      <SidebarContent>
        <Section>
          <SectionTitle>도구</SectionTitle>
          <ToolRow>
            <ToolBtn
              $active={activeTool === 'select'}
              onClick={() => !isLocked && onToolChange('select')}
              title="선택 도구"
              $isLocked={isLocked || isCompleted}
            >
              <img src={IconClick} alt="선택" />
              <span>선택</span>
            </ToolBtn>
            <ToolBtn
              $active={activeTool === 'draw'}
              onClick={() => !isLocked && onToolChange('draw')}
              title="영역 추가"
              $isLocked={isLocked || isCompleted}
            >
              <img src={IconDrag} alt="영역 추가" />
              <span>추가</span>
            </ToolBtn>
          </ToolRow>
        </Section>

        <SectionDivider />
        <Section>
          <SectionTitle>마스킹 유형</SectionTitle>
          <MaskingRow>
            {[
              { value: 'black', label: '검정' },
              { value: 'blur', label: '흐림' },
              { value: 'pixel', label: '모자이크' },
            ].map((type) => (
              <MaskingBtn
                key={type.value}
                $active={maskingType === type.value}
                $isLocked={isLocked || isCompleted}
                onClick={() =>
                  !isLocked && !isCompleted && onMaskingChange(type.value)
                }
              >
                {type.label}
              </MaskingBtn>
            ))}
          </MaskingRow>
        </Section>

        <SectionDivider />
        <Section>
          <PageList>
            {pages
              ?.filter((page) => page.page_number === currentPage)
              .map((page) => (
                <PageItem key={page.page_number}>
                  <Checkbox
                    type="checkbox"
                    id={`page-${page.page_number}`}
                    checked={!!checkedPages[page.page_number]}
                    onChange={() => handleCheck(page.page_number)}
                    disabled={isLocked || isCompleted}
                  />
                  <label htmlFor={`page-${page.page_number}`}>
                    <p>pg.{page.page_number} 검수 완료</p>
                  </label>
                </PageItem>
              ))}
          </PageList>
          <SectionDivider />
          <Header>
            <SectionTitle>검수 진행율</SectionTitle>
            <Progress>{progress}%</Progress>
          </Header>
          <ProgressBar>
            <ProgressFill $width={progress} />
          </ProgressBar>
        </Section>

        <SectionDivider />

        {isAdmin && !isCompleted && (
          <BtnGroup>
            <ApproveBtn
              disabled={!isAllChecked || isSubmitting}
              onClick={() => handleSubmit('approved')}
            >
              승인
            </ApproveBtn>
            <RejectBtn
              disabled={!isAllChecked || isSubmitting}
              onClick={() => handleSubmit('rejected')}
            >
              반려
            </RejectBtn>
          </BtnGroup>
        )}

        {isAdmin && !isCompleted && !isAllChecked && (
          <HintMsg>모든 페이지 검수 후 결정할 수 있습니다.</HintMsg>
        )}

        {!isAdmin && !isCompleted && (
          <HintMsg>승인·반려는 팀 관리자가 결정합니다.</HintMsg>
        )}

        {isCompleted && <HintMsg>검수가 완료된 문서입니다.</HintMsg>}
      </SidebarContent>
    </SidebarContainer>
  );
}

export default ReviewSidebar;

const SidebarContainer = styled.div`
  width: ${(props) => (props.$isOpen ? '22rem' : '0rem')};
  background: rgba(47, 61, 85, 0.8);
  border-left: 1px solid rgba(15, 23, 42, 0.1);
  box-shadow: -4px 0 10px rgba(0, 0, 0, 0.08);
  transition: width 0.3s ease;
  display: flex;
  flex-direction: row;
  position: relative;
  flex-shrink: 0;
  overflow: visible;
`;

const ToggleBtn = styled.button`
  position: absolute;
  top: 50%;
  left: -3rem;
  transform: translateY(-50%);
  width: 3rem;
  height: 100%;
  background: rgba(47, 61, 85, 0.8);
  border: none;
  cursor: pointer;
  font-size: 1.6rem;
  color: #fafaf8;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  z-index: 10;
  transition: all 0.2s ease;
  &:hover {
    background: rgba(47, 61, 85, 0.9);
  }
`;

const SidebarContent = styled.div`
  padding: 2rem 1.5rem 2rem 4.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  width: 22rem;
  flex-shrink: 0;
  overflow-y: auto;
  height: 100%;
  &::-webkit-scrollbar {
    width: 0.4rem;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(117, 132, 156, 0.3);
    border-radius: 1rem;
  }
`;

const Section = styled.div`
  background-color: #fafaf8;
  padding: 1rem;
  border-radius: 0.5rem;
  box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
`;

const SectionTitle = styled.h4`
  font-size: 1.1rem;
  font-weight: 500;
  color: #0f172a;
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

const SectionDivider = styled.div`
  width: 100%;
  height: 1px;
  background: rgba(15, 23, 42, 0.08);
`;

const ToolRow = styled.div`
  display: flex;
  gap: 0.8rem;
`;

const ToolBtn = styled.button`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
  padding: 0.8rem;
  border: 1px solid
    ${(props) => (props.$active ? '#1a61c4' : 'rgba(15,23,42,0.1)')};
  border-radius: 0.5rem;
  background: ${(props) =>
    props.$active ? 'rgba(26, 97, 196, 0.1)' : 'transparent'};
  cursor: ${(props) => (props.$isLocked ? 'not-allowed' : 'pointer')};
  opacity: ${(props) => (props.$isLocked ? 0.5 : 1)};
  transition: all 0.2s;
  img {
    width: 2rem;
  }
  span {
    font-size: 1rem;
    font-family: 'GMarket Sans';
    font-weight: 300;
    color: ${(props) => (props.$active ? '#1a61c4' : '#0f172a')};
  }
  &:hover:not(:disabled) {
    background: rgba(26, 97, 196, 0.08);
  }
`;
const MaskingRow = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const MaskingBtn = styled.button`
  flex: 1;
  padding: 0.6rem 0.4rem;
  border: 1px solid
    ${(props) => (props.$active ? '#1a61c4' : 'rgba(15,23,42,0.1)')};
  border-radius: 0.5rem;
  background: ${(props) =>
    props.$active ? 'rgba(26, 97, 196, 0.1)' : 'transparent'};
  cursor: ${(props) => (props.$isLocked ? 'not-allowed' : 'pointer')};
  opacity: ${(props) => (props.$isLocked ? 0.5 : 1)};
  font-size: 1rem;
  font-family: 'GMarket Sans';
  font-weight: 300;
  color: ${(props) => (props.$active ? '#1a61c4' : '#0f172a')};
  transition: all 0.2s;
  &:hover:not(:disabled) {
    background: rgba(26, 97, 196, 0.08);
  }
`;
const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Progress = styled.span`
  font-size: 1.6rem;
  font-weight: 300;
  color: #1a61c4;
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 0.5rem;
  background: #f1f5f9;
  border-radius: 1rem;
  overflow: hidden;
`;

const ProgressFill = styled.div`
  width: ${(props) => props.$width}%;
  height: 100%;
  background: #1a61c4;
  border-radius: 1rem;
  transition: width 0.3s ease;
`;

const PageList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  max-height: 30vh;
  overflow-y: auto;
  p {
    font-weight: 500;
  }
  &::-webkit-scrollbar {
    width: 0.3rem;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(117, 132, 156, 0.3);
    border-radius: 1rem;
  }
`;

const PageItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  label {
    font-size: 1.2rem;
    font-weight: 300;
    color: #0f172a;
    cursor: pointer;
  }
`;

const Checkbox = styled.input`
  width: 1.5rem;
  height: 1.5rem;
  cursor: ${(props) => (props.disabled ? 'not-allowed' : 'pointer')};
  accent-color: #1a61c4;
  opacity: ${(props) => (props.disabled ? 0.5 : 1)};
`;

const BtnGroup = styled.div`
  display: flex;
  gap: 0.8rem;
`;

const ApproveBtn = styled.button`
  flex: 1;
  padding: 0.8rem;
  font-size: 1.3rem;
  font-family: 'GMarket Sans';
  font-weight: 300;
  border: none;
  border-radius: 0.5rem;
  cursor: ${(props) => (props.disabled ? 'not-allowed' : 'pointer')};
  background: ${(props) =>
    props.disabled ? '#e2e8f0' : 'rgba(26, 97, 196, 0.8)'};
  color: ${(props) => (props.disabled ? '#94a3b8' : 'white')};
  transition: all 0.2s;
  box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.25);

  &:hover:not(:disabled) {
    background: #1450a3;
  }
`;

const RejectBtn = styled.button`
  flex: 1;
  padding: 0.8rem;
  font-size: 1.3rem;
  font-family: 'GMarket Sans';
  font-weight: 300;
  border: none;
  border-radius: 0.5rem;
  cursor: ${(props) => (props.disabled ? 'not-allowed' : 'pointer')};
  background: ${(props) => (props.disabled ? '#e2e8f0' : '#75849C')};
  color: ${(props) => (props.disabled ? '#94a3b8' : 'white')};
  transition: all 0.2s;
  box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.25);

  &:hover:not(:disabled) {
    background: #dc2626;
  }
`;

const HintMsg = styled.p`
  font-size: 1.1rem;
  font-weight: 300;
  color: #94a3b8;
  text-align: center;
  line-height: 1.5;
`;
