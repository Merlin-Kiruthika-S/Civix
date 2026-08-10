import axios from 'axios';

const API_BASE = '/api';

const authApi = axios.create({
  baseURL: API_BASE,
});

const TOKEN_KEY = 'civix_auth_token';
const USER_KEY = 'civix_auth_user';

export const loginUser = async (email, password) => {
  const response = await authApi.post('/auth/login', { email, password });
  if (response.data && response.data.access_token) {
    setStoredSession(response.data.access_token, response.data.user);
  }
  return response.data;
};

export const registerUser = async (name, email, password, role = 'citizen') => {
  const response = await authApi.post('/auth/register', { name, email, password, role });
  if (response.data && response.data.access_token) {
    setStoredSession(response.data.access_token, response.data.user);
  }
  return response.data;
};

export const getStoredToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

export const getStoredUser = () => {
  const data = localStorage.getItem(USER_KEY);
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch (e) {
    return null;
  }
};

export const setStoredSession = (token, user) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const clearStoredSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export default {
  loginUser,
  registerUser,
  getStoredToken,
  getStoredUser,
  setStoredSession,
  clearStoredSession,
};
