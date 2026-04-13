import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import { Provider, useSelector } from 'react-redux';
import store from './redux/store/store';
import GlobalStyle from './styles/GlobalStyles';
import Login from './pages/login/login';
import Signup from './pages/signup/Signup';
import Landing from './pages/mainPage/Landing';
import MainLayout from './components/layout/MainLayout';
import Dashboard from './pages/dashboard/Dashboard';
import NewDocument from './pages/newDocument/NewDocument';
import RecentDocument from './pages/recent/RecentDocument';
import DocumentViewer from './pages/documentViewer/DocumentViewer';
import Trashed from './pages/trashed/Trashed';

const ProtectedRoute = ({ isLoggedIn, children }) => {
  if (!isLoggedIn) return <Navigate to="/" replace />;
  return children;
};

function AppContent() {
  const auth = useSelector((state) => state.auth);
  const isLoggedIn = auth ? auth.isLoggedIn : false;

  return (
    <BrowserRouter>
      <GlobalStyle />
      <Routes>
        <Route
          path="/"
          element={
            !isLoggedIn ? <Landing /> : <Navigate to="/recent" replace />
          }
        />
        <Route
          path="/login"
          element={!isLoggedIn ? <Login /> : <Navigate to="/recent" replace />}
        />
        <Route
          path="/signup"
          element={!isLoggedIn ? <Signup /> : <Navigate to="/recent" replace />}
        />

        <Route
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/recent" element={<RecentDocument />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/new-document" element={<NewDocument />} />
          <Route path='/trashed' element={< Trashed/>}/>
        </Route>

        <Route path="/viewer/:id" element={<DocumentViewer />} />
        {/* <Route
          path="/viewer/:id"
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <DocumentViewer />
            </ProtectedRoute>
          }
        /> */}
        <Route
          path="*"
          element={<Navigate to={isLoggedIn ? '/recent' : '/'} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

export default App;
