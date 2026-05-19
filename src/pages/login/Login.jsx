import React, { useState } from 'react';
import styled from 'styled-components';
import LogoImg from '../../assets/Logo_plain_1.svg';
import UserIcon from '../../assets/icon_user.svg';
import LockIcon from '../../assets/icon_lock.svg';
import EyesOpen from '../../assets/icon_eyes_open.svg';
import EyesShut from '../../assets/icon_eyes_shut.svg';
import Button from '../../components/Button';
import Logo from '../../components/logo/Logo';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { login as apiLogin } from '../../api/auth';
import { login as reduxLogin } from '../../redux/slices/authSlice';

function Login() {
  const [searchParams] = useSearchParams();
  // 상태 관리
  const [idValue, setIdValue] = useState('');
  const [pwValue, setPwValue] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // 에러 메세지 관리
  const [idError, setIdError] = useState('');
  const [pwError, setPwError] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // 정규표현식
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  // handler 함수
  const handleIdChange = (e) => {
    setIdValue(e.target.value);
    setIdError('');

    if (idError) setIdError('');
  };

  const handlePwChange = (e) => {
    setPwValue(e.target.value);
    setPwError('');

    if (pwError) setPwError('');
  };

  // 비밀번호 보이기/숨기기 토글 함수
  const togglePassword = () => {
    setShowPassword(!showPassword);
  };

  // 유효성 검사
  const validationLogin = () => {
    let valid = true;
    if (idValue === '') {
      setIdError('이메일 주소를 입력해 주세요.');
      valid = false;
    } else if (!emailRegex.test(idValue)) {
      setIdError('이메일 형식이 올바르지 않습니다.');
      valid = false;
    }
    if (pwValue === '') {
      setPwError('비밀번호를 입력해 주세요');
      valid = false;
    }
    return valid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validationLogin()) return;

    try {
      const res = await apiLogin(idValue, pwValue);

      localStorage.setItem('accessToken', res.data.access);
      localStorage.setItem('refreshToken', res.data.refresh);

      dispatch(
        reduxLogin({
          user: res.data.user,
          accessToken: res.data.access,
        }),
      );
      const redirect = searchParams.get('redirect');
      navigate(redirect || '/recent', { replace: true });
    } catch (error) {
      console.error('로그인 실패:', error);
      alert('로그인에 실패했습니다. 아이디와 비밀번호를 확인해주세요.');
    }
  };

  return (
    <Container>
      <LoginBox>
        <Title>로그인</Title>

        <Form
          action="submit"
          onSubmit={handleSubmit}
          noValidate
          autoComplete="on"
        >
          <InputGroup>
            {/* 이메일 입력창 */}
            <Section>
              <InputWrapper $isError={!!idError}>
                <InputIcon src={UserIcon} alt="이메일" />
                <Input
                  type="email"
                  value={idValue}
                  onChange={handleIdChange}
                  required
                  placeholder="이메일"
                />
              </InputWrapper>
              {idError && <ErrorMsg>{idError}</ErrorMsg>}
            </Section>

            {/* 비밀번호 입력창 */}
            <Section>
              <InputWrapper $isError={!!pwError}>
                <InputIcon src={LockIcon} alt="비밀번호" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={pwValue}
                  onChange={handlePwChange}
                  required
                  autoComplete="current-password"
                  placeholder="비밀번호"
                />
                <ViewIcon onClick={togglePassword}>
                  <img
                    src={showPassword ? EyesOpen : EyesShut}
                    alt="비밀번호 토글"
                  />
                </ViewIcon>
              </InputWrapper>
              {pwError && <ErrorMsg>{pwError}</ErrorMsg>}
            </Section>
          </InputGroup>

          {/* 로그인 버튼 */}
          <Button
            type="submit"
            backgroundColor="main"
            width="100%"
            height="4.5rem"
            borderRadius="0.5rem"
            fontSize="2.5rem"
            color="white"
          >
            로그인
          </Button>
        </Form>

        {/* 회원가입 메뉴 */}
        <SignupContents>
          <SignupText>계정이 없으신가요?</SignupText>
          <SignupLink to="/signup">회원가입</SignupLink>
        </SignupContents>

        {/* 하단 로고 */}
        <LogoLink to="/">
          <Logo />
        </LogoLink>
      </LoginBox>
    </Container>
  );
}

export default Login;
// --- 스타일 정의 ---

const Container = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #ffffff;
`;

const LoginBox = styled.div`
  width: 100%;
  max-width: 450px;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 20px;
`;

const Title = styled.h1`
  color: #0f172a;
  text-align: center;
  margin-top: 10rem;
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
  gap: 1.6rem;
`;
const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.8rem; /* 인풋들 사이의 간격 */
`;
const InputWrapper = styled.div`
  display: flex;
  align-items: center;
  height: 4.5rem;
  border: 1px solid ${(props) => (props.$isError ? '#ff0000' : '#2f3d55')};
  border-radius: 0.5rem;
  padding: 0 1.5rem;
  box-sizing: border-box;
  background-color: white;
  box-shadow: 0px 4px 10px 0px rgba(0, 0, 0, 0.1);
  position: relative;
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
`;

const InputIcon = styled.img`
  width: 1.9rem;
  margin-right: 1rem;
  object-fit: contain;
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

const Input = styled.input`
  border: none;
  outline: none;
  width: 100%;
  height: 100%;
  font-family: 'GMarket Sans';
  font-size: 1.5rem;
  color: #0f172a;
  font-weight: 300;

  display: flex;
  line-height: normal;
  align-items: center;

  &::placeholder {
    color: #94a3b8;
    line-height: center;
  }
  transition: all 0.2s ease-in-out;
`;

const ViewIcon = styled.span`
  cursor: pointer;
  display: flex;
  align-items: center;
  margin-left: 1rem;

  &:active {
    transform: scale(0.9);
  }

  img {
    width: 1.7rem;
    height: 1.7rem;
    filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.25));
    animation: fadeIn 0.3s ease-in-out;
  }

  @keyframes fadeIn {
    from {
      opacity: 0.5;
      transform: scale(0.8);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }
`;

const SignupContents = styled.div`
  margin-top: 6rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-weight: 300;
`;

const SignupText = styled.p`
  font-size: 1.5rem;
  color: #94a3b8;
  margin: 0;
`;

const SignupLink = styled(Link)`
  font-size: 1.3rem;
  color: #94a3b8;
  text-decoration: underline;
  cursor: pointer;

  &:active {
    transform: scale(1.02);
  }
`;

const LogoLink = styled(Link)`
  margin-top: 100px;
  display: block;
  padding: 15px 30px;
  transition: transform 0.2s;
  /* 
  img {
    width: 17rem;
    display: block;
    box-shadow: 4px 4px 4px 0 rgba(0, 0, 0, 0.25);
  }

  &:hover {
    transform: scale(1.02);
  } */
`;
