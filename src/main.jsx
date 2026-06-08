import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import store, { persistor } from './redux/store/store.js';
import App from './App.jsx';
import GlobalStyle from './styles/GlobalStyles.js';
import { DialogProvider } from './context/DialogContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <GlobalStyle />
        <DialogProvider>
          <App />
        </DialogProvider>
      </PersistGate>
    </Provider>
  </StrictMode>,
);
