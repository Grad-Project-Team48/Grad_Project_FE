import React from 'react';
import styled from 'styled-components';
import Button from './Button';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import LogoImg from '../assets/Logo_plain_1.svg';

export default function Header() {
  const navigate = useNavigate();
  return (
    <>
      <HeaderContainer>
        <LogoWrapper>
          <LogoLink to="/">
            <img src={LogoImg} alt="Bleyend Logo" />
          </LogoLink>
        </LogoWrapper>
        <LoginButton
          type="button"
          width="11rem"
          backgroundColor="main"
          borderRadius="0.5rem"
          fontSize="2rem"
          color="white"
          onClick={() => navigate('/login')}
        >
          로그인
        </LoginButton>
      </HeaderContainer>
      <MainContent>
        <Outlet />
      </MainContent>
    </>
  );
}

// 스타일 정의

const HeaderContainer = styled.header`
  width: 100%;
  height: 7rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 3rem;
  background-color: #ffffff;
  box-shadow: 0 2px 10px 0 rgba(0, 0, 0, 0.25);
  border-bottom: 1px solid #0f172a;
  position: sticky;
  top: 0;
  z-index: 1000;
`;

const LogoWrapper = styled.div`
  display: flex;
  align-items: center;
  cursor: pointer;
`;

const LogoLink = styled(Link)`
  transition: transform 0.2s;

  img {
    width: 15rem;
    display: block;
    box-shadow: 2px 2px 4px 0 rgba(0, 0, 0, 0.5);
  }

  &:hover {
    transform: scale(1.02);
  }
`;

const LoginButton = styled(Button)`
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
`;

const MainContent = styled.main`
  padding-top: 7rem;
  min-height: calc(100vh - 7rem);
`;
