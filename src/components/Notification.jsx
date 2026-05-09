import React from 'react';
import styled from 'styled-components';

const NOTICE_TYPES = {
  detection_complete: (docTitle) =>
    `$"{docTitle}" 문서의 개인정보 탐지가 완료되었습니다. `,
  reviewer_assigned: (docTitle) =>
    `"${docTitle}" 문서에 검수자로 배정되었습니다. `,
};
// 임시 데이터 — 나중에 API로 교체
const MOCK_NOTICES = [
  {
    id: 1,
    type: 'detection_complete',
    docTitle: '개인정보처리방침',
    read: false,
  },
  { id: 2, type: 'reviewer_assigned', docTitle: '3월 중간보고회', read: false },
  { id: 3, type: 'detection_complete', docTitle: '계약서_최종', read: true },
];

function Notification(onClose) {
  return (
    <Container>
      <Header>
        <HeaderTitle>알림</HeaderTitle>
        <AllReadBtn>모두 읽음</AllReadBtn>
      </Header>
      <Divider />
      <NoticeList>
        {MOCK_NOTICES.length === 0 ? (
          <EmptyMsg>최근 알림이 없습니다.</EmptyMsg>
        ) : (
          MOCK_NOTICES.map((notice) => (
            <NoticeItem key={notice.id} $read={notice.read}>
              <Dot $read={notice.read} />
              <NoticeText>
                {NOTICE_TYPES[notice.type]?.(notice.docTitle) ?? '알림'}
              </NoticeText>
            </NoticeItem>
          ))
        )}
      </NoticeList>
    </Container>
  );
}
export default Notification;
const Container = styled.div`
  width: 36rem;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.2rem 1.6rem;
`;

const HeaderTitle = styled.span`
  font-size: 1.4rem;
  font-weight: 500;
  color: #0f172a;
`;

const AllReadBtn = styled.button`
  background: none;
  border: none;
  font-size: 1.1rem;
  font-weight: 300;
  color: #94a3b8;
  cursor: pointer;
  font-family: 'GMarket Sans';
  &:hover {
    color: #0f172a;
  }
`;

const Divider = styled.div`
  width: 100%;
  height: 1px;
  background-color: rgba(117, 132, 156, 0.3);
`;

const NoticeList = styled.div`
  max-height: 30rem;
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
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.2rem 1.6rem;
  cursor: pointer;
  opacity: ${(props) => (props.$read ? 0.4 : 1)};
  border-radius: 0.5rem;
  margin: 0.3rem 0.4rem;
  transition: background 0.2s;
  &:hover {
    background-color: rgba(117, 132, 156, 0.15);
  }
`;

const Dot = styled.div`
  width: 0.6rem;
  height: 0.6rem;
  border-radius: 50%;
  flex-shrink: 0;
  background-color: ${(props) => (props.$read ? 'transparent' : '#1a61c4')};
`;

const NoticeText = styled.span`
  font-size: 1.3rem;
  font-weight: 300;
  color: #0f172a;
  line-height: 1.5;
`;

const EmptyMsg = styled.p`
  padding: 4rem 2rem;
  font-weight: 300;
  color: #94a3b8;
  text-align: center;
  font-size: 1.3rem;
`;
