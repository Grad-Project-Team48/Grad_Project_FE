import React, { useEffect, useRef, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { STATUS_LABEL, STATUS_COLOR } from '../../../constants/docStatus';
import CloseBtnIcon from '../../../assets/icon_close.svg';
import BookmarkIcon from '../../../assets/icon_bookmark.svg';

const STEPS = [
  {
    tag: 'STEP 04',
    title: '대시보드',
    desc: '팀의 모든 문서를 한눈에 확인하세요.\n검수 현황과 진행률을 실시간으로 파악할 수 있습니다.',
  },
  {
    tag: 'STEP 05',
    title: '문서 상세정보',
    desc: '문서를 클릭하면 문서의 상세정보와 검수 상태를 확인할 수 있고,\n문서를 열어서 확인하고 내보내거나 삭제할 수 있습니다.',
  },
  {
    tag: 'STEP 06',
    title: '검수 완료',
    desc: '승인이 완료되면 문서 상태가\n검수 완료로 업데이트됩니다.',
  },
];

const FAKE_DOCS = [
  { id: 1, title: '개인정보처리동의서.pdf', status: 'approved' },
  { id: 2, title: '입사지원서_홍길동.pdf', status: 'reviewing' },
  { id: 3, title: '계약서_2026.pdf', status: 'detected' },
  { id: 4, title: '주민등록증.pdf', status: 'pending' },
];

const AVATAR_COLORS = ['#1a61c4', '#8b5cf6', '#22c55e', '#f59e0b'];
const MEMBERS = ['A', '홍'];

export default function DashboardSection() {
  const sectionRef = useRef(null);
  const [step, setStep] = useState(0);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  // step 2에서 approved로 전환된 문서 상태
  const [approvedDoc, setApprovedDoc] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      if (!sectionRef.current) return;
      const { top, height } = sectionRef.current.getBoundingClientRect();
      const progress = Math.max(
        0,
        Math.min(1, -top / (height - window.innerHeight)),
      );
      const newStep = Math.min(
        STEPS.length - 1,
        Math.floor(progress * STEPS.length),
      );
      setStep(newStep);

      if (newStep >= 1) {
        setSelectedDoc(FAKE_DOCS[1]);
        setModalVisible(true);
      }
      if (newStep < 1) {
        setModalVisible(false);
        setSelectedDoc(null);
        setApprovedDoc(false);
      }
      // step 2: 승인 완료 상태로 전환
      if (newStep >= 2) {
        setApprovedDoc(true);
      } else {
        setApprovedDoc(false);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const currentStep = STEPS[step];
  const percent = 68;
  const docStatus = approvedDoc ? 'approved' : 'reviewing';
  const progressPercent = approvedDoc ? 100 : 60;

  return (
    <Wrapper ref={sectionRef}>
      <Sticky>
        <DashSide>
          <DashShell>
            <DashHeader>
              <DashTitle>대시보드</DashTitle>
              <TeamInfo>
                <OrgName>Bleyend팀</OrgName>
                <AvatarGroup>
                  {MEMBERS.map((m, i) => (
                    <Avatar key={i} $color={AVATAR_COLORS[i]}>
                      {m}
                    </Avatar>
                  ))}
                </AvatarGroup>
              </TeamInfo>
            </DashHeader>

            <ProgressBox>
              <CircularProgress $percent={percent}>
                <div className="inner">{percent}%</div>
              </CircularProgress>
              <StatsGrid>
                <StatItem>
                  <span className="label">문서 수</span>
                  <span className="val">24</span>
                </StatItem>
                <StatItem>
                  <span className="label">검수 대기</span>
                  <span className="val">3</span>
                </StatItem>
                <StatItem>
                  <span className="label">검수 중</span>
                  <span className="val">5</span>
                </StatItem>
                <StatItem>
                  <span className="label">검수 완료</span>
                  <span className="val">16</span>
                </StatItem>
              </StatsGrid>
            </ProgressBox>

            <DocGrid>
              <DocCard $new>
                <DocThumb $new>
                  <span>＋</span>
                </DocThumb>
                <DocName>새 문서</DocName>
              </DocCard>
              {FAKE_DOCS.map((doc) => {
                // 선택된 문서(id=2)는 step에 따라 상태 변경
                const displayStatus =
                  doc.id === 2 && approvedDoc ? 'approved' : doc.status;
                return (
                  <DocCard
                    key={doc.id}
                    $selected={modalVisible && selectedDoc?.id === doc.id}
                    onClick={() => {
                      setSelectedDoc(doc);
                      setModalVisible(true);
                    }}
                  >
                    <DocThumb>
                      <DocLines>
                        {[85, 70, 90, 60, 75].map((w, i) => (
                          <DocLine key={i} $w={w} />
                        ))}
                      </DocLines>
                      <StatusBadge $color={STATUS_COLOR[displayStatus]}>
                        {STATUS_LABEL[displayStatus]}
                      </StatusBadge>
                    </DocThumb>
                    <DocName>{doc.title}</DocName>
                  </DocCard>
                );
              })}
            </DocGrid>
          </DashShell>

          {/* 모달 */}
          {modalVisible && selectedDoc && (
            <ModalOverlay>
              <ModalBox>
                <CloseBtnWrap onClick={() => setModalVisible(false)}>
                  <img src={CloseBtnIcon} alt="닫기" />
                </CloseBtnWrap>
                <ModalTop>
                  <DocThumbnail>
                    <DocLines style={{ padding: '1rem' }}>
                      {[85, 70, 90, 60, 75, 50, 80].map((w, i) => (
                        <DocLine key={i} $w={w} />
                      ))}
                    </DocLines>
                  </DocThumbnail>
                  <InfoText>
                    <TitleRow>
                      <BookmarkBtnWrap>
                        <img src={BookmarkIcon} alt="즐겨찾기" />
                      </BookmarkBtnWrap>
                      <ModalTitle>{selectedDoc.title}</ModalTitle>
                    </TitleRow>
                    <InfoRow>팀: 팀01</InfoRow>
                    <InfoRow>공유자: 홍길동</InfoRow>
                    <InfoRow>생성일: 2026-01-01 09:30</InfoRow>
                    <BtnRow>
                      <ActionBtn $primary>문서 열기</ActionBtn>
                      <ActionBtn>내보내기</ActionBtn>
                      <ActionBtn $danger>삭제</ActionBtn>
                    </BtnRow>
                  </InfoText>
                </ModalTop>

                <Divider />

                <StatusSection>
                  <StatusRow>
                    <StatusDot $color={STATUS_COLOR[docStatus]} />
                    <StatusTxt $color={STATUS_COLOR[docStatus]}>
                      {STATUS_LABEL[docStatus]}
                    </StatusTxt>
                    {/* 승인 완료 시 체크 뱃지 */}
                    {approvedDoc && <ApprovedBadge>✓ 승인됨</ApprovedBadge>}
                  </StatusRow>

                  <ProgressLabel>
                    ● 검수 진행률: {progressPercent}%
                  </ProgressLabel>
                  <ProgressBarWrap>
                    <ProgressBar $w={progressPercent} />
                  </ProgressBarWrap>

                  {/* step 1(검수중): 승인/반려 버튼 표시 */}
                  {!approvedDoc && progressPercent === 100 && (
                    <ApproveBtns>
                      <ApproveBtn $highlight>승인</ApproveBtn>
                      <RejectBtn>반려</RejectBtn>
                    </ApproveBtns>
                  )}
                </StatusSection>
              </ModalBox>
            </ModalOverlay>
          )}
        </DashSide>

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

/* ── Styled ── */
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
const DashSide = styled.div`
  flex: 1.4;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
`;
const DashShell = styled.div`
  width: 56rem;
  height: 64rem;
  background: #fff;
  border-radius: 1.2rem;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
  padding: 2rem;
  gap: 1.6rem;
`;
const DashHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;
const DashTitle = styled.h2`
  font-size: 1.8rem;
  font-weight: 300;
  color: #0f172a;
  margin: 0;
`;
const TeamInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;
const OrgName = styled.span`
  font-size: 1.4rem;
  font-weight: 300;
  color: #0f172a;
`;
const AvatarGroup = styled.div`
  display: flex;
  flex-direction: row-reverse;
`;
const Avatar = styled.div`
  width: 2.4rem;
  height: 2.4rem;
  border-radius: 50%;
  background: ${(p) => p.$color};
  color: #fff;
  font-size: 1rem;
  font-weight: 300;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #fff;
  margin-left: -0.6rem;
`;
const ProgressBox = styled.div`
  display: flex;
  align-items: center;
  gap: 2rem;
  background: rgba(117, 132, 156, 0.05);
  border-radius: 0.5rem;
  padding: 1.6rem;
  box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.15);
`;
const CircularProgress = styled.div`
  width: 8rem;
  height: 8rem;
  border-radius: 50%;
  flex-shrink: 0;
  background: conic-gradient(
    #1a61c4 ${(p) => p.$percent * 3.6}deg,
    rgba(47, 61, 85, 0.15) 0deg
  );
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  &::after {
    content: '';
    position: absolute;
    width: 6.4rem;
    height: 6.4rem;
    background: #dcdfe3;
    border-radius: 50%;
  }
  .inner {
    position: relative;
    z-index: 1;
    font-size: 1.4rem;
    font-weight: 700;
    color: #1e293b;
  }
`;
const StatsGrid = styled.div`
  display: flex;
  gap: 2rem;
  flex: 1;
  justify-content: space-around;
`;
const StatItem = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
  .label {
    font-size: 1.1rem;
    color: #64748b;
  }
  .val {
    font-size: 2rem;
    font-weight: 700;
    color: #1e293b;
  }
`;
const DocGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.2rem;
  overflow-y: auto;
  flex: 1;
`;
const DocCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  cursor: pointer;
  border-radius: 0.4rem;
`;
const DocThumb = styled.div`
  aspect-ratio: 3/4;
  background: ${(p) => (p.$new ? 'rgba(117,132,156,0.3)' : '#f8fafc')};
  border: 1px solid #e2e8f0;
  border-radius: 0.3rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  padding: 0.8rem;
  span {
    font-size: 2rem;
    color: rgba(100, 116, 139, 0.5);
  }
`;
const DocLines = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  width: 100%;
`;
const DocLine = styled.div`
  height: 0.5rem;
  width: ${(p) => p.$w}%;
  background: #e2e8f0;
  border-radius: 0.2rem;
`;
const StatusBadge = styled.div`
  position: absolute;
  bottom: 0.4rem;
  right: 0.4rem;
  font-size: 0.8rem;
  font-weight: 600;
  color: ${(p) => p.$color};
  background: #fff;
  border: 1px solid ${(p) => p.$color};
  border-radius: 10rem;
  padding: 0.1rem 0.4rem;
  transition:
    color 0.4s,
    border-color 0.4s;
`;
const DocName = styled.span`
  font-size: 0.95rem;
  color: #334155;
  font-weight: 300;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

/* 모달 */
const fadeIn = keyframes`from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); }`;
const ModalOverlay = styled.div`
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 1.2rem;
  animation: ${fadeIn} 0.3s ease;
  z-index: 10;
`;

const ModalBox = styled.div`
  background: #fafaf8;
  width: 38rem;
  padding: 2rem;
  border-radius: 0.5rem;
  position: relative;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
`;

const CloseBtnWrap = styled.button`
  position: absolute;
  top: 1.2rem;
  right: 1.2rem;
  background: none;
  border: none;
  cursor: pointer;
  img {
    width: 2.4rem;
  }
`;

const ModalTop = styled.div`
  display: flex;
  gap: 1.2rem;
  padding-bottom: 1rem;
`;

const DocThumbnail = styled.div`
  width: 10rem;
  flex-shrink: 0;
  background: rgba(117, 132, 156, 0.15);
  border: 1px solid #e2e8f0;
  border-radius: 0.3rem;
  overflow: hidden;
  display: flex;
  align-items: center;
`;

const InfoText = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
`;

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin-bottom: 0.4rem;
`;

const BookmarkBtnWrap = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  flex-shrink: 0;
  img {
    width: 1.6rem;
  }
`;

const ModalTitle = styled.h3`
  font-size: 1.4rem;
  font-weight: 300;
  color: #0f172a;
  margin: 0;
  word-break: break-all;
`;

const InfoRow = styled.p`
  font-size: 1.1rem;
  color: #64748b;
  font-weight: 300;
  margin: 0;
`;
const BtnRow = styled.div`
  display: flex;
  gap: 0.4rem;
  margin-top: auto;
`;
const ActionBtn = styled.button`
  flex: 1;
  font-size: 1rem;
  font-weight: 300;
  border: none;
  border-radius: 0.4rem;
  padding: 0.4rem;
  cursor: pointer;
  background: ${(p) =>
    p.$primary ? '#2f3d55' : p.$danger ? '#ef4444' : 'rgba(117,132,156,0.2)'};
  color: ${(p) => (p.$primary || p.$danger ? '#fff' : '#0f172a')};
`;
const Divider = styled.div`
  width: 100%;
  height: 1px;
  background: rgba(15, 23, 42, 0.2);
  margin: 0.8rem 0;
`;
const StatusSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
`;
const StatusRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
`;
const StatusDot = styled.span`
  width: 0.7rem;
  height: 0.7rem;
  border-radius: 50%;
  background: ${(p) => p.$color};
  flex-shrink: 0;
  transition: background 0.4s;
`;
const StatusTxt = styled.span`
  font-size: 1.1rem;
  font-weight: 300;
  color: ${(p) => p.$color};
  transition: color 0.4s;
`;
const ApprovedBadge = styled.span`
  margin-left: auto;
  font-size: 1rem;
  font-weight: 600;
  color: #22c55e;
  background: rgba(34, 197, 94, 0.1);
  border: 1px solid #22c55e;
  border-radius: 10rem;
  padding: 0.2rem 0.8rem;
  animation: ${fadeIn} 0.4s ease;
`;
const ProgressLabel = styled.div`
  font-size: 1.1rem;
  color: #0f172a;
  font-weight: 300;
`;
const ProgressBarWrap = styled.div`
  width: 100%;
  height: 0.4rem;
  background: #f1f5f9;
  border-radius: 1rem;
  overflow: hidden;
`;
const ProgressBar = styled.div`
  width: ${(p) => p.$w}%;
  height: 100%;
  background: #1a61c4;
  border-radius: 1rem;
  transition: width 0.6s ease-out;
`;
const ApproveBtns = styled.div`
  display: flex;
  gap: 0.6rem;
`;
const ApproveBtn = styled.button`
  flex: 1;
  padding: 0.5rem;
  font-size: 1.1rem;
  border: none;
  border-radius: 0.4rem;
  cursor: pointer;
  background: ${(p) => (p.$highlight ? '#1a61c4' : '#2f3d55')};
  color: #fff;
  box-shadow: ${(p) =>
    p.$highlight ? '0 0 0 2px rgba(26,97,196,0.4)' : 'none'};
  transition: background 0.2s;
`;
const RejectBtn = styled.button`
  flex: 1;
  padding: 0.5rem;
  font-size: 1.1rem;
  border: none;
  border-radius: 0.4rem;
  cursor: pointer;
  background: rgba(117, 132, 156, 0.3);
  color: #0f172a;
`;

/* 텍스트 사이드 */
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
