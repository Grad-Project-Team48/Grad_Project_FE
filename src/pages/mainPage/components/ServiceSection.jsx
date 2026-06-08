import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';

const ITEMS = [
  { id: 0, type: 'ai' },
  { id: 1, type: 'ai' },
  { id: 2, type: 'ai' },
  { id: 3, type: 'manual' },
  { id: 4, type: 'manual' },
];

const STEPS = [
  {
    tag: 'STEP 01',
    title: 'AI 자동 탐지',
    desc: '문서를 업로드하면 AI가 이름, 전화번호,\n이메일 등 개인정보를 자동으로 찾아냅니다.',
    highlight: [0, 1, 2],
    masked: false,
  },
  {
    tag: 'STEP 02',
    title: '직접 선택',
    desc: 'AI가 놓친 정보는 직접 드래그해\n선택 영역을 추가할 수 있습니다.',
    highlight: [0, 1, 2, 3, 4],
    masked: false,
  },
  {
    tag: 'STEP 03',
    title: '최종 마스킹',
    desc: '모든 탐지가 완료되면 한 번에 마스킹한 후 내보냅니다.\n원본은 안전하게 보관됩니다.',
    highlight: [0, 1, 2, 3, 4],
    masked: true,
  },
];

function ItemHighlight({ id, type, step, currentStep }) {
  const isHighlighted = currentStep.highlight.includes(id);
  const isMasked = currentStep.masked && isHighlighted;
  const isManual = type === 'manual';
  const showManual = step >= 1 && isManual;

  return (
    <InlineHighlight
      $visible={isHighlighted}
      $masked={isMasked}
      $manual={isManual && showManual && !isMasked}
    />
  );
}

export default function ServiceSection() {
  const sectionRef = useRef(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      if (!sectionRef.current) return;
      const { top, height } = sectionRef.current.getBoundingClientRect();
      const progress = Math.max(
        0,
        Math.min(1, -top / (height - window.innerHeight)),
      );
      setStep(Math.min(STEPS.length - 1, Math.floor(progress * STEPS.length)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const currentStep = STEPS[step];

  const hi = (id) => ({ id, type: ITEMS[id].type, step, currentStep });

  return (
    <Wrapper ref={sectionRef}>
      <Sticky>
        <DocSide>
          <ViewerShell>
            <ViewerHeader>
              <ViewerTitle>
                개인정보 처리 동의서.pdf <ViewerChevron>∨</ViewerChevron>
              </ViewerTitle>
            </ViewerHeader>

            <ViewerBody>
              <PageWrap>
                <DocPage>
                  <DocTable>
                    <tbody>
                      <tr>
                        <DocTh>성명</DocTh>
                        <DocTd colSpan={3}>
                          홍길동 <ItemHighlight {...hi(0)} />
                        </DocTd>
                      </tr>
                      <tr>
                        <DocTh>연락처</DocTh>
                        <DocTd colSpan={3}>
                          010-1234-5678 <ItemHighlight {...hi(1)} />
                        </DocTd>
                      </tr>
                      <tr>
                        <DocTh>이메일</DocTh>
                        <DocTd>
                          hong@example.com <ItemHighlight {...hi(2)} />
                        </DocTd>
                        <DocTh>주소</DocTh>
                        <DocTd>
                          서울시 강남구 <ItemHighlight {...hi(3)} />
                        </DocTd>
                      </tr>
                      <tr>
                        <DocTh>서명</DocTh>
                        <DocTd colSpan={3}>
                          홍길동 (인) <ItemHighlight {...hi(4)} />
                        </DocTd>
                      </tr>
                    </tbody>
                  </DocTable>
                  <DocBody>
                    <DocBodyLine w={92} />
                    <DocBodyLine w={85} />
                  </DocBody>
                </DocPage>
              </PageWrap>
            </ViewerBody>

            <ViewerFooter>
              <FooterCtrl>
                <FooterBtn>−</FooterBtn>
                <FooterZoom>100%</FooterZoom>
                <FooterBtn>+</FooterBtn>
              </FooterCtrl>
              <FooterPage>〈 1 / 40 〉</FooterPage>
            </ViewerFooter>
          </ViewerShell>
        </DocSide>

        <TextSide>
          <StepTag>{currentStep.tag}</StepTag>
          <StepTitle>{currentStep.title}</StepTitle>
          <StepDesc>{currentStep.desc}</StepDesc>
          <Dots>
            {STEPS.map((_, i) => (
              <Dot key={i} $active={i === step} />
            ))}
          </Dots>
        </TextSide>
      </Sticky>
    </Wrapper>
  );
}

const Wrapper = styled.section`
  height: 300vh;
  position: relative;
  background: #0d1f3c;
`;
const Sticky = styled.div`
  position: sticky;
  top: 0;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6rem;
  padding: 0 5rem;
`;
const DocSide = styled.div`
  flex: 1.2;
  display: flex;
  align-items: center;
  justify-content: center;
`;
const ViewerShell = styled.div`
  width: 52rem;
  height: 62rem;
  background: #1e2d45;
  border-radius: 1.2rem;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
`;
const ViewerHeader = styled.div`
  height: 5rem;
  background: #1a2940;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 1.6rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
`;

const ViewerTitle = styled.span`
  font-size: 1.3rem;
  font-weight: 600;
  color: #fff;
  display: flex;
  align-items: center;
  gap: 0.4rem;
`;
const ViewerChevron = styled.span`
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.5);
`;

const ViewerBody = styled.div`
  flex: 1;
  display: flex;
  overflow: hidden;
  background: #243450;
`;
const PageWrap = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  overflow: hidden;
`;
const DocPage = styled.div`
  width: 100%;
  background: #fff;
  border-radius: 0.4rem;
  padding: 2rem;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.3);
`;
const DocTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 1.6rem;
`;
const DocTh = styled.th`
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  padding: 0.6rem 0.8rem;
  font-size: 1rem;
  font-weight: 600;
  color: #334155;
  white-space: nowrap;
  width: 8rem;
`;
const DocTd = styled.td`
  border: 1px solid #cbd5e1;
  padding: 0.6rem 0.8rem;
  font-size: 1rem;
  color: #1e293b;
  position: relative;
`;
const DocBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding-top: 0.8rem;
`;
const DocBodyLine = styled.div`
  height: 0.8rem;
  width: ${(p) => p.w}%;
  background: #e2e8f0;
  border-radius: 0.3rem;
`;
const InlineHighlight = styled.div`
  position: absolute;
  inset: 2px;
  border-radius: 0.3rem;
  pointer-events: none;
  background: ${(p) =>
    p.$masked
      ? '#1e293b'
      : p.$manual
        ? 'rgba(99,102,241,0.18)'
        : 'rgba(26,97,196,0.15)'};
  border: 1.5px solid
    ${(p) => (p.$masked ? '#1e293b' : p.$manual ? '#6366f1' : '#2563eb')};
  opacity: ${(p) => (p.$visible ? 1 : 0)};
  transform: ${(p) => (p.$visible ? 'scaleX(1)' : 'scaleX(0)')};
  transform-origin: left center;
  transition:
    opacity 0.4s ease,
    transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
`;
const ViewerFooter = styled.div`
  height: 5.6rem;
  background: rgba(255, 255, 255, 0.06);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2rem;
  padding: 0 2rem;
`;
const FooterCtrl = styled.div`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2rem;
  padding: 0.4rem 1rem;
`;
const FooterBtn = styled.button`
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  font-size: 1.4rem;
  cursor: pointer;
  padding: 0 0.4rem;
`;
const FooterZoom = styled.span`
  font-size: 1.2rem;
  color: #fff;
  padding: 0 0.6rem;
`;
const FooterPage = styled.span`
  font-size: 1.2rem;
  color: rgba(255, 255, 255, 0.6);
`;

const TextSide = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1.6rem;
`;
const StepTag = styled.span`
  font-size: 1.2rem;
  font-weight: 700;
  color: #2563eb;
  letter-spacing: 0.15rem;
`;
const StepTitle = styled.h2`
  font-size: 4rem;
  font-weight: 700;
  color: #fafaf8;
  letter-spacing: -0.1rem;
  line-height: 1.2;
`;
const StepDesc = styled.p`
  font-size: 1.6rem;
  color: rgba(255, 255, 255, 0.55);
  line-height: 1.8;
  white-space: pre-line;
`;
const Dots = styled.div`
  display: flex;
  gap: 0.8rem;
  margin-top: 1.2rem;
`;
const Dot = styled.div`
  width: 0.8rem;
  height: 0.8rem;
  border-radius: 50%;
  background: ${(p) => (p.$active ? '#fafaf8' : 'rgba(255,255,255,0.2)')};
  transition: background 0.3s;
`;
