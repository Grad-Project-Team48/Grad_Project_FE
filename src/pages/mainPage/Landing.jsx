import React from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import Logo from '../../components/logo/Logo';
import LogoImg from '../../assets/Logo_plain_1.svg';

function Landing() {
  const navigate = useNavigate();

  return (
    <LandingContainer>
      <MainSection>
        {/* 중앙 콘텐츠 */}
        <Center>
          <Subtitle>개인정보 마스킹 서비스</Subtitle>
          <h1>
            민감한 개인정보,
            <br />손 쉽게 보호하기
          </h1>
          <LogoWrap>
            <img src={LogoImg} alt="블라인드" />
          </LogoWrap>
        </Center>

        {/* 스크롤 유도 */}
        <ScrollCue>
          <ScrollText>scroll</ScrollText>
          <ScrollArrow />
        </ScrollCue>
      </MainSection>
    </LandingContainer>
  );
}

export default Landing;

const LandingContainer = styled.div`
  width: 100%;
  min-height: 100vh;
  background-color: #fafaf8;
  display: flex;
  flex-direction: column;
  font-family: 'Pretendard';
`;

const MainSection = styled.section`
  width: 100%;
  height: 100vh;
  background-color: #0f172a;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
`;

const Center = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2.4rem;
  text-align: center;

  h1 {
    font-size: 4.8rem;
    font-weight: 300;
    color: #fafaf8;
    line-height: 1.2;
    letter-spacing: -0.15rem;
  }
`;

const Subtitle = styled.p`
  font-size: 1.3rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.45);
  letter-spacing: 0.1rem;
  text-transform: uppercase;
`;

/* 로고를 흰색으로 반전 */
const LogoWrap = styled.div`
`;

/* 스크롤 유도 — 하단 고정 */
const ScrollCue = styled.div`
  position: absolute;
  bottom: 3.2rem;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
`;

const ScrollText = styled.span`
  font-size: 1.1rem;
  letter-spacing: 0.2rem;
  color: rgba(255, 255, 255, 0.35);
  text-transform: uppercase;
`;

const ScrollArrow = styled.div`
  width: 2rem;
  height: 2rem;
  border-right: 2px solid rgba(255, 255, 255, 0.35);
  border-bottom: 2px solid rgba(255, 255, 255, 0.35);
  transform: rotate(45deg);
  animation: bob 1.5s ease-in-out infinite;

  @keyframes bob {
    0%,
    100% {
      transform: rotate(45deg) translateY(0);
    }
    50% {
      transform: rotate(45deg) translateY(6px);
    }
  }
`;
