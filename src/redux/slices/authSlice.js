import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isLoggedIn: false,
  user: null,
  token: null, // JWT 토큰을 저장할 공간 추가
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login: (state, action) => {
      state.isLoggedIn = true;
      state.user = action.payload.user;
      state.token = action.payload.token; 
    },
    logout: (state) => {
      state.isLoggedIn = false;
      state.user = null;
      state.token = null; 

      localStorage.removeItem('token'); 
    },
  },
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;