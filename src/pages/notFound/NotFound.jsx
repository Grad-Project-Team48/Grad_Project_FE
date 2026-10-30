import styled from 'styled-components';
import IconEye from '../../assets/icon_eyes_open_2.svg';
import IconError from '../../assets/icon_error.svg';
import { useNavigate } from 'react-router-dom';
function NotFound({ offline = false }) {
  const navigate = useNavigate();

  return (
    <Wrapper>
      <Icons onClick={() => navigate('/')}>
        <Eyes src={IconEye} alt="" />
        <Bubble src={IconError} alt="" />
      </Icons>
      <Code>{offline ? 'OFFLINE' : '404'}</Code>
      <Msg>
        {offline
          ? '네트워크 연결이 끊어졌습니다. 연결 상태를 확인해 주세요.'
          : '찾을 수 없는 페이지입니다.'}
      </Msg>
    </Wrapper>
  );
}
export default NotFound;

const Wrapper = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #f0f0f0;
  color: #0f172a;
`;
const Icons = styled.div`
  cursor: pointer;
  position: relative;
  width: 4.5rem;
  height: 4.5rem;
  margin-bottom: 3rem;
`;

const Eyes = styled.img`
  width: 100%;
  height: 100%;
`;

const Bubble = styled.img`
  position: absolute;
  top: -5.5rem;
  left: 5rem;
  width: 5rem;
`;

const Code = styled.h1`
  margin: 0;
  font-size: 8rem;
  font-weight: 300;
  letter-spacing: 0.8rem;
`;
const Msg = styled.p`
  margin: 0.4rem 0 0;
  font-size: 3.2rem;
  font-weight: 300;
`;
