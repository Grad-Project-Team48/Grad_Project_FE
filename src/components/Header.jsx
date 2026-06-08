import React from 'react';
import styled from 'styled-components';
import Button from './Button';
import { Link, useNavigate } from 'react-router-dom';
import Logo from './logo/Logo';

export default function Header() {
  const navigate = useNavigate();
  return (
    <>
      <HeaderContainer>
        <Link to="/" style={{ textDecoration: 'none' }}>
          <Logo />
        </Link>
        <BtnGroup>
          <ActionButton
            type="button"
            width="11rem"
            backgroundColor="main"
            borderRadius="0.5rem"
            fontSize="2rem"
            color="white"
            onClick={() => navigate('/login')}
          >
            로그인
          </ActionButton>
          <ActionButton
            type="button"
            width="13rem"
            backgroundColor="main"
            borderRadius="0.5rem"
            fontSize="2rem"
            color="white"
            onClick={() => navigate('/signup')}
          >
            회원가입
          </ActionButton>
        </BtnGroup>
      </HeaderContainer>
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
  background-color: #fafaf8;
  box-shadow: 0 2px 10px 0 rgba(0, 0, 0, 0.25);
  position: sticky;
  top: 0;
  z-index: 1000;
`;
const BtnGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;
const ActionButton = styled(Button)`
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
`;
