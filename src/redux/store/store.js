import { configureStore, createSlice } from '@reduxjs/toolkit';

// 1. 데이터 슬라이스(작은 보관함 단위) 만들기
const authSlice = createSlice({
  name: 'auth',
  initialState: { isLoggedIn: false, user: null },
  reducers: {
    login: (state, action) => {
      state.isLoggedIn = true;
      state.user = action.payload;
    },
    logout: (state) => {
      state.isLoggedIn = false;
      state.user = null;
    },
  },
});

// 2. 전체 Store에 합치기
const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
  },
});

export const { login, logout } = authSlice.actions;
export default store;
