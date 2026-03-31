import React, { useRef, useState } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
function Landing() {
  const navigate = useNavigate();

  return (
    <>
      <LandingContainer>
        <Header />
      </LandingContainer>
    </>
  );
}

export default Landing;

const LandingContainer = styled.div`
  width: 100%;
  min-height: 100vh;
  background-color: #fff;
  display: flex;
  flex-direction: column;
`;
