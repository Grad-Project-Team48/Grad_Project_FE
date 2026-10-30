import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import LogoImg from '../../assets/Logo_plain_1.svg';
import ToggleBtn from '../../assets/btn_toggle.svg';
import Button from '../../components/Button';
import Logo from '../../components/logo/Logo';
import { Link, useNavigate } from 'react-router-dom';
import { useDialog } from '../../context/DialogContext';
import {
  checkEmail,
  sendVerificationCode,
  verifyCode,
  register,
} from '../../api/auth';

function SignUp() {
  const navigate = useNavigate();
  const { showAlert } = useDialog();
  // 상태 관리
  const [idValue, setIdValue] = useState('');
  const [domain, setDomain] = useState('');
  const [isCustom, setIsCustom] = useState(false);
  const [nameValue, setNameValue] = useState('');
  const [pwValue, setPwValue] = useState('');
  const [pwConfirmValue, setPwConfirmValue] = useState('');
  const [authCode, setAuthCode] = useState('');
  const [timeLeft, setTimeLeft] = useState(0); // 타이머 남은 시간
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [startTime, setStartTime] = useState(null); // 시작 시간 기록용
  const [isAuthVerified, setIsAuthVerified] = useState(false); // 인증 완료 상태

  // 에러/성공 메세지
  const [idError, setIdError] = useState('');
  const [isEmailAvailable, setIsEmailAvailable] = useState(false);
  const [nameError, setNameError] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwConfirmError, setPwConfirmError] = useState('');
  const [authError, setAuthError] = useState('');

  // 정규표현식
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const passwordRegex =
    /^(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*()_+={}\]:;"'<>,.?/\\|`~])[A-Za-z\d!@#$%^&*()_+={}\]:;"'<>,.?/\\|`~]{8,16}$/;
  const nameRegex = /^[가-힣a-zA-Z0-9]{2,10}$/;

  // 인증코드 타이머 로직
  useEffect(() => {
    let timer;
    if (isTimerActive && timeLeft > 0) {
      timer = setInterval(() => {
        const now = Date.now();
        const diff = Math.max(0, Math.floor((startTime + 300000 - now) / 1000));

        setTimeLeft(diff);

        if (diff <= 0) {
          setIsTimerActive(false);
          setAuthError('인증 시간이 만료되었습니다. 다시 시도해주세요.');
          clearInterval(timer);
        }
      }, 1000);
    }
    return () => clearInterval(timer); // 컴포넌트 언마운트 시 정리
  }, [isTimerActive, startTime]);

  // 타이머 포맷 변환 함수 (00:00 형태로 만들기)
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // handler 함수
  const handleIdChange = (e) => {
    setIdValue(e.target.value);
    setIdError('');
    setIsEmailAvailable(false);

    if (idError) setIdError(''); // 에러 뜬 상태에서 재입력하면 에러 지워주기!
  };

  const handleDomainChange = (e) => {
    const value = e.target.value;
    if (value === 'custom') {
      setIsCustom(true);
      setDomain('');
    } else {
      setIsCustom(false);
      setDomain(value);
    }
    setIdError('');
    setIsEmailAvailable(false);
  };

  const handleNameChange = (e) => {
    setNameValue(e.target.value);
    setNameError('');

    if (nameError) setNameError('');
  };

  const handlePwChange = (e) => {
    const value = e.target.value;
    setPwValue(value);

    const errorMsg = getPasswordErrorMessage(value);
    setPwError(errorMsg);

    if (pwConfirmValue && value !== pwConfirmValue) {
      setPwConfirmError('비밀번호가 일치하지 않습니다.');
    } else {
      setPwConfirmError('');
    }
  };

  const handlePwConfirmChange = (e) => {
    const value = e.target.value;
    setPwConfirmValue(value);

    if (value === '') {
      setPwConfirmError('비밀번호 확인이 필요합니다.');
    } else if (value !== pwValue) {
      setPwConfirmError('비밀번호가 일치하지 않습니다.');
    } else {
      setPwConfirmError('');
    }
  };
  // 비번 오류메세지 생성
  // 상세 에러 메시지 생성을 위한 함수
  const getPasswordErrorMessage = (password) => {
    if (password.length === 0) return '비밀번호를 입력해 주세요.';
    if (password.length < 8 || password.length > 16)
      return '8~16자 사이로 입력해 주세요.';

    const hasLow = /[a-z]/.test(password);
    const hasNum = /\d/.test(password);
    const hasSpec = /[!@#$%^&*()_+={}\]:;"'<>,.?/\\|`~]/.test(password);

    if (!hasLow) return '영문 소문자가 포함되어야 합니다.';
    if (!hasNum) return '숫자가 포함되어야 합니다.';
    if (!hasSpec) return '특수문자가 포함되어야 합니다.';

    return '';
  };

  // 이메일 중복 확인
  const handleCheckEmail = async () => {
    if (!idValue || !domain) {
      setIdError('이메일을 먼저 입력해주세요.');
      return;
    }
    const fullEmail = `${idValue}@${domain}`;

    try {
      await checkEmail(fullEmail);
      setIsEmailAvailable(true);
      setIdError('');
    } catch (err) {
      setIsEmailAvailable(false);
      setIdError(err.response?.data?.message || '이미 사용 중인 이메일입니다.');
    }
  };
  // (타이머) 인증 버튼 클릭 핸들러
  // 인증코드 발송 연결
  const handleSendAuthCode = async () => {
    const fullEmail = `${idValue}@${domain}`;
    try {
      await sendVerificationCode(fullEmail);
      setIsSent(true);
      setIsTimerActive(true);
      setStartTime(Date.now());
      setTimeLeft(300);
      setAuthError('');
      await showAlert('인증 코드가 발송되었습니다.');
    } catch (err) {
      setAuthError('코드 발송에 실패했습니다. 이메일을 확인해주세요.');
    }
  };

  // 인증코드 확인
  const handleConfirmAuthCode = async () => {
    if (!authCode.trim()) {
      setAuthError('인증코드를 입력해 주세요.');
      return;
    }
    const fullEmail = `${idValue}@${domain}`;
    try {
      await verifyCode(fullEmail, authCode);
      setIsAuthVerified(true);
      setIsTimerActive(false);
      setAuthError('');
      await showAlert('이메일 인증이 완료되었습니다.');
    } catch (err) {
      setAuthError('인증번호가 일치하지 않거나 만료되었습니다.');
    }
  };

  // 유효성 검사
  const validationSignup = () => {
    let valid = true;

    // 이메일 검사
    const fullEmail = `${idValue}@${domain}`;
    if (idValue === '') {
      setIdError('필수 입력 정보입니다.');
      valid = false;
    } else if (!emailRegex.test(fullEmail)) {
      setIdError('올바르지 않은 형식의 이메일 입니다.');
      valid = false;
    }

    // 닉네임 검사
    if (!nameValue) {
      setNameError('닉네임을 입력해주세요.');
      valid = false;
    } else if (!nameRegex.test(nameValue)) {
      setNameError('이름은 2글자 이상이어야 합니다.');
      valid = false;
    }
    // 비밀번호 검사 + 재검사
    if (!pwConfirmValue) {
      setPwConfirmError('비밀번호 확인이 필요합니다.');
      valid = false;
    } else if (pwValue !== pwConfirmValue) {
      setPwConfirmError('비밀번호가 일치하지 않습니다.');
      valid = false;
    }

    return valid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validationSignup() || !isAuthVerified) {
      if (!isAuthVerified) {
        setAuthError('이메일 인증을 완료해야 합니다.');
        return;
      }
      return;
    }

    try {
      const fullEmail = `${idValue}@${domain}`;
      await register(fullEmail, nameValue, pwValue, pwConfirmValue);

      await showAlert('회원가입을 축하합니다! 로그인 페이지로 이동합니다.');
      navigate('/login');
    } catch (err) {
      await showAlert(
        err.response?.data?.message ||
          '회원가입에 실패했습니다. 다시 시도해주세요.',
      );
    }
  };

  return (
    <Container>
      <SignUpBox>
        <Title>회원가입</Title>

        <Form action="submit" onSubmit={handleSubmit} noValidate>
          <InputGroup>
            {/* 이메일 입력 섹션 */}
            <Section>
              <Row gap="0.7rem">
                <InputWrapper style={{ flex: 1 }} $isError={!!idError}>
                  <Input
                    placeholder="이메일"
                    required
                    value={idValue}
                    onChange={handleIdChange}
                    readOnly={isAuthVerified}
                  />
                </InputWrapper>
                <AtSymbol>@</AtSymbol>
                {isCustom ? (
                  <DomainInputWrapper style={{ flex: 1 }}>
                    <Input
                      placeholder="직접 입력"
                      value={domain}
                      onChange={(e) => setDomain(e.target.value)}
                      required
                      autoFocus
                      readOnly={isAuthVerified}
                    />
                  </DomainInputWrapper>
                ) : (
                  <SelectWrapper>
                    {/* 이메일 도메인 선택하기 */}
                    <select
                      onChange={handleDomainChange}
                      disabled={isAuthVerified}
                    >
                      <option value="">선택</option>
                      <option value="gmail.com">gmail.com</option>
                      <option value="naver.com">naver.com</option>
                      <option value="daum.net">daum.net</option>
                      <option value="outlook.com">outlook.com</option>
                      <option value="hotmail.com">hotmail.com</option>
                      <option value="custom">직접 입력</option>
                    </select>
                  </SelectWrapper>
                )}
                <Button
                  type="button"
                  width="10rem"
                  backgroundColor="main"
                  padding="1.4rem 0 1.4rem"
                  borderRadius="0.5rem"
                  fontSize="1.5rem"
                  color="white"
                  height="100%"
                  onClick={handleCheckEmail}
                >
                  중복 확인
                </Button>
              </Row>

              {/* 이메일 사용불가 */}
              {idError && <ErrorMsg>{idError}</ErrorMsg>}
              {/* 이메일 사용가능 */}
              {isEmailAvailable && (
                <SuccessMsg>사용 가능한 이메일입니다.</SuccessMsg>
              )}
            </Section>

            {/* 인증코드 섹션 */}
            <Section>
              <Row gap="0.7rem">
                <Button
                  type="button"
                  width="13.9rem"
                  height="4.5rem"
                  backgroundColor={isTimerActive ? 'sub' : 'main'}
                  padding="1.4rem 0 1.4rem"
                  borderRadius="0.5rem"
                  fontSize="1.5rem"
                  color="white"
                  onClick={handleSendAuthCode}
                  disabled={
                    isTimerActive || isAuthVerified || !isEmailAvailable
                  }
                >
                  {isSent ? '재전송하기' : '인증코드 전송'}
                </Button>
                <InputWrapper style={{ flex: 1, paddingRight: '1rem' }}>
                  <Input
                    placeholder={
                      isTimerActive ? formatTime(timeLeft) : '인증코드 입력'
                    }
                    value={authCode}
                    onChange={(e) => {
                      setAuthCode(e.target.value);
                      if (authError) setAuthError('');
                    }}
                    readOnly={isAuthVerified}
                  />
                  <ConfirmBtn
                    type="button"
                    width="7.6rem"
                    borderRadius="0.5rem"
                    backgroundColor="main"
                    fontSize="1.3rem"
                    color="white"
                    onClick={handleConfirmAuthCode}
                  >
                    확인
                  </ConfirmBtn>
                </InputWrapper>
              </Row>
              {authError && <ErrorMsg align="right">{authError}</ErrorMsg>}
            </Section>

            {/* 닉네임 입력 */}
            <Section>
              <InputWrapper $isError={!!nameError}>
                <Input
                  placeholder="닉네임"
                  value={nameValue}
                  onChange={handleNameChange}
                />
              </InputWrapper>
              {nameError && <ErrorMsg>{nameError}</ErrorMsg>}
            </Section>

            {/* 비밀번호 입력 */}
            <Section>
              <InputWrapper $isError={!!pwError}>
                <Input
                  placeholder="비밀번호 (소문자, 숫자, 특수문자 포함 8~16자)"
                  type="password"
                  value={pwValue}
                  onChange={handlePwChange}
                  required
                />
              </InputWrapper>

              {pwError && <ErrorMsg>{pwError}</ErrorMsg>}
            </Section>

            {/* 비밀번호 확인 */}
            <Section>
              <InputWrapper $isError={!!pwConfirmError}>
                <Input
                  placeholder="비밀번호 확인"
                  type="password"
                  value={pwConfirmValue}
                  onChange={handlePwConfirmChange}
                  required
                />
              </InputWrapper>

              {pwConfirmError && <ErrorMsg>{pwConfirmError}</ErrorMsg>}
            </Section>
          </InputGroup>

          {/* 2. 하단 회원가입 버튼 (InputGroup과 간격 27px) */}
          <Button
            type="submit"
            backgroundColor="main"
            width="100%"
            height="4.5rem"
            borderRadius="0.5rem"
            fontSize="2.5rem"
            fontWeight="light"
            disabled={!isAuthVerified}
          >
            회원가입
          </Button>
        </Form>

        <LoginContents>
          <LoginText> 이미 계정이 있으신가요?</LoginText>
          <LoginLink to="/login">로그인</LoginLink>
        </LoginContents>

        <LogoLink to="/">
          <Logo />
        </LogoLink>
      </SignUpBox>
    </Container>
  );
}

export default SignUp;

// --- 스타일 정의 ---

const Container = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #ffffff;
`;

const SignUpBox = styled.div`
  width: 100%;
  max-width: 45rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 20px;
`;

const Title = styled.h1`
  color: #0f172a;
  text-align: center;
  margin-top: 3rem;
  margin-bottom: 6rem;
  font-size: 6rem;
  font-weight: 300;
  line-height: normal;
  letter-spacing: 3px;
`;

const Form = styled.form`
  width: 100%;
  max-width: 42.9rem;
  display: flex;
  flex-direction: column;
  gap: 2.7rem;
`;

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: ${(props) => props.gap || '0'};
`;

const InputWrapper = styled.div`
  display: flex;
  align-items: center;
  height: 4.5rem;
  min-width: 14.6rem;
  border: 1px solid ${(props) => (props.$isError ? '#ff0000' : '#2f3d55')};
  border-radius: 0.5rem;
  padding: 0 15px;
  background-color: #fafaf8;
  box-sizing: border-box;
  box-shadow: 0px 4px 10px 0px rgba(0, 0, 0, 0.1);
  position: relative;
`;

const DomainInputWrapper = styled.div`
  width: 120px;
  height: 4.5rem;
  border: 1px solid #2f3d55;
  border-radius: 0.5rem;
  overflow: hidden;
  font-size: 1.5rem;
  font-weight: 300;
  padding-left: 0.5rem;
`;

const Input = styled.input`
  border: none;
  outline: none;
  width: 100%;
  height: 100%;
  font-family: 'GMarket Sans';
  font-size: 1.5rem;
  font-weight: 300;
  padding-top: 2px;
  &::placeholder {
    color: #94a3b8;
  }
`;

const AtSymbol = styled.span`
  font-size: 1.5rem;
  font-weight: 300;
  color: #94a3b8;
`;

const SelectWrapper = styled.div`
  width: 120px;
  height: 45px;
  border: 1px solid #2f3d55;
  border-radius: 0.5rem;
  background-color: #fafaf8;
  position: relative;
  overflow: hidden;

  &::after {
    content: '';
    position: absolute;
    right: 1.2rem;
    top: 50%;
    transform: translateY(-50%);
    width: 1rem;
    background-image: url(${ToggleBtn});
    background-repeat: no-repeat;
    background-position: center;
    background-size: contain;
    pointer-events: none;
  }

  select {
    width: 14.6rem;
    height: 100%;
    border: none;
    outline: none;
    padding: 0 10px;
    font-family: 'GMarket Sans';
    font-size: 1.5rem;
    color: #0f172a;
    font-weight: 300;
    background: transparent;

    //브라우저 기본 화살표 삭제
    -webkit-appearance: none; /* 크롬, 사파리 */
    -moz-appearance: none; /* 파이어폭스 */
    appearance: none; /* 표준 */
  }
`;

const ConfirmBtn = styled(Button)`
  height: 3rem !important; /* !important로 공통 컴포넌트의 기본 높이를 덮어씌움 */
  min-height: 3rem;
  padding: 0; /* 내부 패딩 초기화 */
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0; /* 버튼 크기 고정 */

  /* GMarket Sans 중앙 보정 */
  padding-top: 1px;
  font-weight: 300;
`;

const ErrorMsg = styled.span`
  color: #ff0000;
  font-size: 1.2rem;
  font-weight: 300;
  text-align: ${(props) => props.align || 'left'};
  animation: slideDown 0.2s ease-out;

  @keyframes slideDown {
    from {
      opacity: 0;
      transform: translateY(-5px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const SuccessMsg = styled(ErrorMsg)`
  color: #22c55e;
`;

const LoginContents = styled.div`
  margin-top: 6rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-weight: 300;
`;

const LoginText = styled.p`
  font-size: 1.5rem;
  color: #94a3b8;
  margin: 0;
`;

const LoginLink = styled(Link)`
  font-size: 1.3rem;
  color: #94a3b8;
  text-decoration: underline;
  cursor: pointer;

  &:active {
    transform: scale(1.02);
  }
`;

const LogoLink = styled(Link)`
  margin-top: 5rem;
  display: block;
  padding: 15px 30px;
  transition: transform 0.2s;

  &:hover {
    transform: scale(1.02);
  }
`;
