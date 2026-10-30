import {
  BrowserRouter,
  Route,
  Routes,
  Navigate,
  useLocation,
} from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useEffect, useState } from 'react';
import GlobalStyle from './styles/GlobalStyles';
import ScrollToTop from './components/layout/ScrollToTop';
import Login from './pages/login/Login';
import Signup from './pages/signup/Signup';
import Landing from './pages/mainPage/Landing';
import LandingLayout from './components/layout/LandingLayout';
import MainLayout from './components/layout/MainLayout';
import Dashboard from './pages/dashboard/Dashboard';
import NewDocument from './pages/newDocument/NewDocument';
import DocumentViewer from './pages/documentViewer/DocumentViewer';
import Trashed from './pages/trashed/Trashed';
import Favorites from './pages/favorites/Favorites';
import MyReviews from './pages/myReviews/MyReviews';
import TeamManage from './pages/teamManage/TeamManage';
import InvitationAccept from './pages/invitation/InvitationAccept';
import NotFound from './pages/notFound/NotFound';
import { setOrganization } from './redux/slices/authSlice';
import { getMyOrganizations } from './api/organization';
import { useDialog } from './context/DialogContext';

const ProtectedRoute = ({ isLoggedIn, children }) => {
  if (!isLoggedIn) return <Navigate to="/" replace />;
  return children;
};

// 로그인 직후 /login 라우트가 대시보드로 보내버리지 않도록 ?redirect 를 따른다
function LoginRedirect() {
  const { search } = useLocation();
  const redirect = new URLSearchParams(search).get('redirect');
  const safe = redirect?.startsWith('/') && !redirect.startsWith('//');
  return <Navigate to={safe ? redirect : '/dashboard'} replace />;
}

function ConnectionGuard({ children }) {
  const { pathname } = useLocation();
  const [offline, setOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOffline = () => setOffline(true);
    const handleOnline = () => setOffline(false);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  const isViewer = pathname.startsWith('/viewer');
  if (offline && !isViewer) return <NotFound offline />;
  return children;
}

function AppContent() {
  const auth = useSelector((state) => state.auth);
  const isLoggedIn = auth ? auth.isLoggedIn : false;
  const dispatch = useDispatch();
  const { showAlert } = useDialog();

  useEffect(() => {
    if (!isLoggedIn) return;
    const fetchOrg = async () => {
      try {
        const res = await getMyOrganizations();
        const active = res.data?.find((o) => o.is_active);
        if (active) dispatch(setOrganization(active));
      } catch (err) {
        await showAlert('팀을 불러오는데 실패했습니다.');
      }
    };
    fetchOrg();
  }, [isLoggedIn]);

  return (
    <BrowserRouter>
      {/* 새로고침/화면으로 다시 돌아올 때 최상단으로 이동 */}
      <ScrollToTop />
      <GlobalStyle />
      <ConnectionGuard>
        <Routes>
          <Route
            element={
              !isLoggedIn ? (
                <LandingLayout />
              ) : (
                <Navigate to="/dashboard" replace />
              )
            }
          >
            <Route path="/" element={<Landing />} />
          </Route>

          <Route
            element={
              <ProtectedRoute isLoggedIn={isLoggedIn}>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/team/:orgId/manage" element={<TeamManage />} />
            <Route path="/reviews" element={<MyReviews />} />
            <Route path="/new-document" element={<NewDocument />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/trashed" element={<Trashed />} />
          </Route>

          <Route
            path="/viewer/:id"
            element={
              <ProtectedRoute isLoggedIn={isLoggedIn}>
                <DocumentViewer />
              </ProtectedRoute>
            }
          />
          <Route
            path="/login"
            element={!isLoggedIn ? <Login /> : <LoginRedirect />}
          />
          <Route
            path="/signup"
            element={
              !isLoggedIn ? <Signup /> : <Navigate to="/dashboard" replace />
            }
          />
          <Route
            path="/invitations/:token/accept"
            element={<InvitationAccept />}
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </ConnectionGuard>
    </BrowserRouter>
  );
}

function App() {
  return <AppContent />;
}

export default App;
