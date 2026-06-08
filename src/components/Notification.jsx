import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import IconBin from '../assets/icon_trash.svg';
import { useDialog } from '../context/DialogContext';
import {
  getNotifications,
  readNotification,
  readAllNotifications,
  deleteAllNotifications,
  deleteNotification,
} from '../api/notifications';

const NOTICE_TYPES = {
  detection_done: (doc) =>
    `"${doc}" 문서 탐지가 완료됐습니다. 확인하시겠습니까?`,
  review_assigned: (doc) =>
    `"${doc}" 문서 검수가 시작됐습니다. 확인하시겠습니까?`,
  review_approved: (doc) =>
    `"${doc}" 문서 검수가 완료됐습니다. 확인하시겠습니까?`,
  review_rejected: (doc) => `"${doc}" 문서가 반려되었습니다. 확인하시겠습니까?`,
};

function Notification({ onClose }) {
  const { showAlert, showConfirm } = useDialog();
  const [notices, setNotices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchNotif = async () => {
    try {
      const res = await getNotifications();
      const list = res.data?.results ?? res.data?.data ?? res.data ?? [];
      setNotices(list);
    } catch (err) {
      await showAlert('알림창 로드에 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotif();
  }, []);

  const handleConfirm = async (notice) => {
    try {
      await readNotification(notice.id);
      setNotices((prev) =>
        prev.map((n) => (n.id === notice.id ? { ...n, is_read: true } : n)),
      );
    } catch (err) {
      await showAlert('알림 읽음 처리에 실패했습니다.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteNotification(id);
      setNotices((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      await showAlert('알림 삭제에 실패했습니다');
    }
  };

  const handleConfirmAll = async () => {
    try {
      await readAllNotifications();
      setNotices((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch (err) {
      await showAlert('전체 읽음 처리에 실패했습니다.');
    }
  };

  const handleDeleteAll = async () => {
    const ok = await showConfirm('모든 알림을 삭제하시겠습니까?');
    if (!ok) return;
    try {
      await deleteAllNotifications();
      setNotices([]);
    } catch (err) {
      await showAlert('전체 삭제 처리에 실패했습니다.');
    }
  };

  const getMessage = (notice) => {
    const docTitle = notice.document_title ?? notice.document?.title ?? '';
    return NOTICE_TYPES[notice.type]?.(docTitle) ?? notice.message ?? '알림';
  };

  return (
    <Container>
      <Header>
        <HeaderTitle>모든 알림</HeaderTitle>
        <BtnGroup>
          <HeaderBtn onClick={handleConfirmAll}>모두 읽음</HeaderBtn>
          <HeaderBtn onClick={handleDeleteAll}>전체 삭제</HeaderBtn>
        </BtnGroup>
      </Header>
      <Divider />
      <NoticeList>
        {isLoading ? (
          <EmptyMsg>알림 불러오는 중...</EmptyMsg>
        ) : notices.length === 0 ? (
          <EmptyMsg>최근 알림이 없습니다.</EmptyMsg>
        ) : (
          notices.map((notice) => (
            <NoticeItem key={notice.id} $read={notice.is_read}>
              <DeleteBtn onClick={() => handleDelete(notice.id)}>
                <img src={IconBin} alt="삭제" />
              </DeleteBtn>
              <NoticeBody>
                <NoticeText>{getMessage(notice)}</NoticeText>
                <OrgName>{notice.organization_name ?? ''}</OrgName>
              </NoticeBody>
              <Actions>
                {!notice.is_read && (
                  <>
                    <ActionBtn $primary onClick={() => handleConfirm(notice)}>
                      확인
                    </ActionBtn>
                    <ActionBtn onClick={() => handleDelete(notice.id)}>
                      취소
                    </ActionBtn>
                  </>
                )}
              </Actions>
              <ItemDivider />
            </NoticeItem>
          ))
        )}
      </NoticeList>
    </Container>
  );
}

export default Notification;

const Container = styled.div`
  width: 38rem;
  background: #fafaf8;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.2rem 1.6rem;
`;

const HeaderTitle = styled.span`
  font-size: 1.6rem;
  font-weight: 500;
  color: #0f172a;
`;

const BtnGroup = styled.div`
  display: flex;
  gap: 0.8rem;
`;

const HeaderBtn = styled.button`
  padding: 0.6rem 1.4rem;
  border: none;
  border-radius: 0.8rem;
  font-size: 1.2rem;
  font-family: 'GMarket Sans';
  font-weight: 300;
  cursor: pointer;
  background: rgba(117, 132, 156, 0.3);
  color: #0f172a;
  transition: all 0.2s;
  &:hover {
    background: rgba(117, 132, 156, 0.5);
  }
`;

const Divider = styled.div`
  width: 100%;
  height: 1px;
  background-color: rgba(117, 132, 156, 0.3);
`;

const NoticeList = styled.div`
  max-height: 40rem;
  overflow-y: auto;
  &::-webkit-scrollbar {
    width: 0.4rem;
  }
  &::-webkit-scrollbar-thumb {
    background-color: #cbd5e1;
    border-radius: 1rem;
  }
`;

const NoticeItem = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem 1.6rem;
  opacity: ${(props) => (props.$read ? 0.5 : 1)};
  transition: background 0.2s;
  &:hover {
    background: rgba(117, 132, 156, 0.05);
  }
`;

const DeleteBtn = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  color: #94a3b8;
  display: flex;
  align-items: center;
  flex-shrink: 0;
  padding: 0.4rem;
  border-radius: 0.3rem;
  transition: all 0.2s;
  img {
    width: 1.6rem;
    opacity: 0.5;
  }
  &:hover img {
    opacity: 1;
  }
`;

const NoticeBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  flex: 1;
`;

const NoticeText = styled.span`
  font-size: 1.3rem;
  font-weight: 300;
  color: #0f172a;
  line-height: 1.5;
  text-align: right;
`;

const OrgName = styled.span`
  font-size: 1.1rem;
  font-weight: 300;
  color: #94a3b8;
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  flex-shrink: 0;
`;

const ActionBtn = styled.button`
  padding: 0.6rem 1.4rem;
  border: none;
  border-radius: 0.8rem;
  font-size: 1.2rem;
  font-family: 'GMarket Sans';
  font-weight: 300;
  cursor: pointer;
  background: ${(props) =>
    props.$primary ? 'rgba(117, 132, 156, 0.4)' : 'rgba(117, 132, 156, 0.2)'};
  color: #0f172a;
  transition: all 0.2s;
  &:hover {
    filter: brightness(0.9);
  }
`;

const ItemDivider = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 1px;
  background: rgba(117, 132, 156, 0.15);
`;

const EmptyMsg = styled.p`
  padding: 4rem 2rem;
  font-weight: 300;
  color: #94a3b8;
  text-align: center;
  font-size: 1.3rem;
`;
