import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import store from './redux/store/store';
import GlobalStyle from './styles/GlobalStyles';
import Header from './components/Header';
import AuthHeader from './components/AuthHeader';
import Login from './pages/login/login';
import Signup from './pages/signup/Signup';
import MainLayout from './components/layout/MainLayout';
import Dashboard from './pages/dashboard/Dashboard';
import NewDocument from './pages/newDocument/NewDocument';
import RecentDocument from './pages/recent/RecentDocument';

function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <GlobalStyle />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route element={<MainLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
             <Route path="/recent" element={<RecentDocument />} />
            {/*<Route path="/all" element={<AllDocuments />} />
            <Route path="/trash" element={<Trash />} /> */}
            {/* 새 문서 올리는 페이지도 여기에 추가! */}
            <Route path="/new-document" element={<NewDocument />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </Provider>
  );
}

export default App;
