import React from 'react';
import styled from 'styled-components';
import Header from '../Header';
import { Outlet, useNavigate } from 'react-router-dom';
import Logo from '../logo/Logo';

export default function LandingLayout() {
  const navigate = useNavigate();

  return (
    <LayoutContainer>
      <Header />
      <Outlet />
    </LayoutContainer>
  );
}

const LayoutContainer = styled.div`
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
`;


const LoginBtn = styled.button`
  font-size: 1.5rem;
  color: #fafaf8;
  background: none;
  border: 1px solid rgba(255, 255, 255, 0.3);
  padding: 0.6rem 1.6rem;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: background 0.2s;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
`;
