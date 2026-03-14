import axios from 'axios';

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000',

  // 요청이 너무 오래 걸릴 경우 자동으로 취소합니다.
  timeout: 5000,

  headers: {
    'Content-Type': 'application/json',
  },
});

// 인터셉터: 요청을 보내기 직전이나 응답을 받기 직전에 가로채서 특정 작업 수행
// 요청 인터셉터
instance.interceptors.request.use(
  (config) => {
    // ex) 로컬 스토리지에 저장된 로그인 토큰이 있다면 모든 헤더에 자동으로 넣어줍니다.
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    // 요청 과정에서 에러가 발생했을 때 처리
    return Promise.reject(error);
  },
);

// 응답 인터셉터
instance.interceptors.response.use((response) => {
  return response.data;
},
(error) => {
    if (error.response && error.response.status === 401) {
        console.log("로그인이 만료되었습니다.");
    }
}
);

export default instance;
