import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import { Provider, useSelector } from 'react-redux';
import store from './redux/store/store';
import GlobalStyle from './styles/GlobalStyles';
import Login from './pages/login/login';
import Signup from './pages/signup/Signup';
import Landing from "./pages/mainPage/Landing"; 
import MainLayout from './components/layout/MainLayout';
import Dashboard from './pages/dashboard/Dashboard';
import NewDocument from './pages/newDocument/NewDocument';
import RecentDocument from './pages/recent/RecentDocument';

// 1. 보호된 라우트 컴포넌트 정의
const ProtectedRoute = ({ isLoggedIn, children }) => {
  if (!isLoggedIn) return <Navigate to="/" replace />;
  return children;
};

// 2. 실제 라우팅 로직 (useSelector를 사용하기 위해 Provider 자식으로 배치)
function AppContent() {
  const auth = useSelector((state) => state.auth);
  const isLoggedIn = auth ? auth.isLoggedIn : false; // 안전한 참조

  return (
    <BrowserRouter>
      <GlobalStyle />
      <Routes>
        {/* 비로그인 메인: Landing */}
        <Route path="/" element={!isLoggedIn ? <Landing /> : <Navigate to="/recent" replace />} />
        <Route path="/login" element={!isLoggedIn ? <Login /> : <Navigate to="/recent" replace />} />
        <Route path="/signup" element={!isLoggedIn ? <Signup /> : <Navigate to="/recent" replace />} />

        {/* 로그인 전용 레이아웃 */}
        <Route element={<ProtectedRoute isLoggedIn={isLoggedIn}><MainLayout /></ProtectedRoute>}>
          <Route path="/recent" element={<RecentDocument />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/new-document" element={<NewDocument />} />
        </Route>

        <Route path="*" element={<Navigate to={isLoggedIn ? "/recent" : "/"} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

// 3. 최상위 Provider 설정
function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

export default App;