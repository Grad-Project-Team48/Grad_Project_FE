import React, { useState } from 'react';
import styled from 'styled-components';
import { Outlet } from 'react-router-dom';
import AuthHeader from '../AuthHeader';
import Sidebar from '../Sidebar';

export default function MainLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <LayoutContainer>
      <AuthHeader />
      <BodyWrapper>
        <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
        <MainContent $isSidebarOpen={isSidebarOpen}>
          <Outlet /> 
        </MainContent>
      </BodyWrapper>
    </LayoutContainer>
  );
}

const LayoutContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
`;

const BodyWrapper = styled.div`
  display: flex;
  flex: 1;
  position: relative;
`;

const MainContent = styled.main`
  flex: 1;
  /* 사이드바 너비만큼 왼쪽 마진을 주어 본문이 가려지지 않게 함 */
  margin-left: ${(props) => (props.$isSidebarOpen ? '26rem' : '0')};
  transition: margin-left 0.3s ease-in-out;
  padding: 4rem;
  background-color: #f8fafc;
  overflow-y: auto;
`;