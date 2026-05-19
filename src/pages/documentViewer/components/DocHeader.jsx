import React, { useState, useRef } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import useOutsideClick from '../../../hooks/useOutsideClick';
import Dropdown from '../../../components/Dropdown';
import { getDocumentDownloadUrl } from '../../../api/documents';
import IconSidebar from '../../../assets/icon_sidebar_doc.svg';
import IconToggle from '../../../assets/btn_toggle_fff.svg';
import IconHistory from '../../../assets/icon_time.svg';
import IconProfile from '../../../assets/icon_user_profile.svg';
import BtnPrev from '../../../assets/btn_prev.svg';

// 유저/업데이트 데이터는 나중에 API로 받아오기
const MOCK_USERS = [
  { id: 1, name: '김경원', img: 'https://via.placeholder.com/32' },
  { id: 2, name: '이창현', img: 'https://via.placeholder.com/32' },
  { id: 2, name: '유다형', img: 'https://via.placeholder.com/32' },
  { id: 2, name: '박현우', img: 'https://via.placeholder.com/32' },
];

const MOCK_UPDATES = [
  { id: 1, user: '김경원', action: '댓글 남김', time: '3분 전' },
  { id: 2, user: '유다형', action: '댓글 남김', time: '12분 전' },
  { id: 3, user: '박현우', action: '배정된 부분 검수 완료', time: '1시간 전' },
];

function DocHeader({
  isSidebarOpen,
  setIsSidebarOpen,
  docTitle,
  docId,
  onFavorite,
  onDelete,
  isFavorite,
  collaborators,
}) {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const menuRef = useRef(null);
  const historyRef = useRef(null);

  useOutsideClick(menuRef, () => setIsMenuOpen(false));
  useOutsideClick(historyRef, () => setIsHistoryOpen(false));

  const handleDownload = async () => {
    try {
      const response = await getDocumentDownloadUrl(docId);
      const downloadUrl = response.data.download_url;

      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', docTitle || 'document');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setIsMenuOpen(false);
    } catch (error) {
      console.error('다운로드 실패:', error);
      alert('다운로드 URL을 가져오는 데 실패했습니다.');
    }
  };

  return (
    <>
      <HeaderContainer>
        <HeaderLeft>
          <BackBtn onClick={() => navigate(-1)}>
            <img src={BtnPrev} alt="뒤로가기" />
          </BackBtn>
          <TitleArea ref={menuRef}>
            <DocTitle>{docTitle}</DocTitle>
            <ToggleBtn
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              $isOpen={isMenuOpen}
            >
              <img src={IconToggle} alt="메뉴" />
            </ToggleBtn>

            {isMenuOpen && (
              <Dropdown width="16rem" left="0" top="3.5rem">
                <DropDownItem onClick={() => navigate(-1)}>
                  뒤로가기
                </DropDownItem>
                <DropDownItem onClick={onFavorite}>
                  {isFavorite ? '즐겨찾기 해제' : '즐겨찾기 등록'}
                </DropDownItem>
                <DropDownItem onClick={handleDownload}>
                  문서 다운로드
                </DropDownItem>
                <DropDownItem onClick={onDelete} style={{ color: '#ef4444' }}>
                  문서 삭제
                </DropDownItem>
              </Dropdown>
            )}
          </TitleArea>
        </HeaderLeft>

        <HeaderRight>
          <UserGroup>
            {collaborators?.map((u) => (
              <Avatar key={u.userId} title={u.userName}>
                {u.userName[0]}
              </Avatar>
            ))}
          </UserGroup>
          <HistoryArea ref={historyRef}>
            <IconButton onClick={() => setIsHistoryOpen(!isHistoryOpen)}>
              <img src={IconHistory} alt="히스토리" />
            </IconButton>
            {isHistoryOpen && (
              <Dropdown width="20rem" right="0" top="4rem">
                <HistoryTitle>최근 업데이트</HistoryTitle>
                {MOCK_UPDATES.map((update) => (
                  <HistoryItem key={update.id}>
                    <p>
                      {update.user}님이 {update.action}
                    </p>
                    <span>{update.time}</span>
                  </HistoryItem>
                ))}
              </Dropdown>
            )}
          </HistoryArea>
        </HeaderRight>
      </HeaderContainer>
    </>
  );
}

export default DocHeader;

const HeaderContainer = styled.header`
  width: 100%;
  height: 6rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(47, 61, 85, 0.9);
  box-shadow: 0 2px 10px 0 rgba(0, 0, 0, 0.25);
  position: sticky;
  padding: 0 2rem;
  top: 0;
  z-index: 1000;
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const BackBtn = styled.button`
  background: rgba(47, 61, 85, 1);
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 2px 2px 10px 0 rgba(0, 0, 0, 0.25);

  transition: background 0.2s;
  img {
    width: 1.8rem;
  }
  &:hover {
    scale: 1.05;
    transition: all 0.2s;
  }
`;

const TitleArea = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.2rem;
`;

const DocTitle = styled.h1`
  color: #ffffff;
  text-align: center;
  font-size: 2rem;
  font-style: normal;
  font-weight: 300;
  line-height: normal;
  margin: 0;
`;

const ToggleBtn = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  img {
    width: 2rem;
    transition: transform 0.2s;
    transform: ${(props) => (props.$isOpen ? 'rotate(180deg)' : 'rotate(0)')};
  }
`;

const DropDownItem = styled.div`
  padding: 0.8rem 0.8rem;
  margin: 0.4rem 0.4rem;
  font-size: 1.3rem;
  font-weight: 300;
  color: #0f172a;
  cursor: pointer;
  border-radius: 0.5rem;
  transition: background-color 0.2s ease;
  background-color: transparent;
  &:hover {
    background-color: rgba(117, 132, 156, 0.3);
  }
`;

const HeaderRight = styled.div`
  display: flex;
  align-items: center;
  gap: 1.5rem;
`;

const UserGroup = styled.div`
  display: flex;
  flex-direction: row-reverse;
`;

const Avatar = styled.div`
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  background: #1a61c4;
  color: #fafaf8;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  font-weight: 500;
  border: 2px solid white;
  margin-left: -0.8rem;
  cursor: default;
`;

const HistoryArea = styled.div`
  position: relative;
`;

const IconButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 0.5rem;
  img {
    width: 3rem;
  }
`;

const HistoryTitle = styled.div`
  padding: 1rem;
  font-weight: 300;
  font-size: 1.5rem;
  border-bottom: 1px solid #fff;
  color: #0f172a;
`;

const HistoryItem = styled.div`
  padding: 1rem;
  border-bottom: 1px solid #fff;
  font-size: 1.2rem;
  font-weight: 300;
  &:last-child {
    border-bottom: none;
  }
  p {
    margin: 0;
    color: #0f172a;
  }
  span {
    font-size: 1.1rem;
    color: #94a3b8;
  }
`;
