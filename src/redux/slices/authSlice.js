import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isLoggedIn: false,
  user: null,
  accessToken: null,
  organization: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login: (state, action) => {
      state.isLoggedIn = true;
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
    },
    logout: (state) => {
      state.isLoggedIn = false;
      state.user = null;
      state.accessToken = null;

      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    },
    setOrganization: (state, action) => {
      state.organization = action.payload;
    },
  },
});

export const { login, logout, setOrganization } = authSlice.actions;
export default authSlice.reducer;
