import React, { useState, useRef } from 'react';
import styled from 'styled-components';
import { Outlet } from 'react-router-dom';
import AuthHeader from '../AuthHeader';
import Sidebar from '../Sidebar';
import useOutsideClick from '../../hooks/useOutsideClick';

export default function MainLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);

  useOutsideClick(sidebarRef, () => setIsSidebarOpen(false));

  return (
    <LayoutContainer>
      <AuthHeader />
      <BodyWrapper>
        <Sidebar
          ref={sidebarRef}
          isOpen={isSidebarOpen}
          setIsOpen={setIsSidebarOpen}
        />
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
  background-color: #fafaf8;
`;

const BodyWrapper = styled.div`
  display: flex;
  flex: 1;
  position: relative;
`;

const MainContent = styled.main`
  flex: 1;
  margin-left: ${(props) => (props.$isSidebarOpen ? '26rem' : '0')};
  transition: margin-left 0.3s ease-in-out;
  padding: 4rem;
  background-color: #fff;
  overflow-y: auto;
`;
