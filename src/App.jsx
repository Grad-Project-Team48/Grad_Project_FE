import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import store from './redux/store/store';
import GlobalStyle from './styles/GlobalStyles';
import Header from './components/Header';
import AuthHeader from './components/AuthHeader';
import Login from './pages/login/login';
import Signup from './pages/signup/Signup';
import Dashboard from './pages/dashboard/Dashboard';

function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <GlobalStyle />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<AuthHeader />}>
            <Route path="/signup" element={<Signup />} />
            <Route path="/" element={<Dashboard />} />
          </Route>
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </BrowserRouter>
    </Provider>
  );
}

export default App;
