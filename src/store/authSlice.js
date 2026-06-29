import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getAuthUser as getAuthUserApi } from '../api';

const getToken = localStorage.getItem('token');

export const getAuthUser = createAsyncThunk('auth/get-user', async ({ callback }, { rejectWithValue }) => {
  try {
    const res = await getAuthUserApi();
    if (callback) {
      callback();
    }
    return res?.user ?? null;
  } catch (err) {
    localStorage.removeItem('token');
    if (callback) {
      callback();
    }
    return rejectWithValue(err?.message || err);
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    value: {
      user: null,
      token: getToken ? getToken : null,
    },
  },
  reducers: {
    logout: (state) => {
      state.value = {
        user: null,
        token: null,
      };

      localStorage.removeItem('token');
      window.location.href = '/auth/login';
    },
    login: (state, action) => {
      state.value = {
        token: localStorage.getItem('token') ? localStorage.getItem('token') : null,
        ...(action?.payload?.user && { user: action?.payload?.user }),
      };
    },
    updateUser: (state, action) => {
      state.value = {
        ...state.value,
        user: { ...state.value.user, ...action.payload },
      };
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getAuthUser.fulfilled, (state, { payload }) => {
      state.value.user = payload ?? null;
      if (!payload) {
        state.value.token = null;
      }
    });
    builder.addCase(getAuthUser.rejected, (state) => {
      state.value.user = null;
      state.value.token = null;
    });
  },
});

export const { login, logout, updateUser } = authSlice.actions;

export default authSlice.reducer;
