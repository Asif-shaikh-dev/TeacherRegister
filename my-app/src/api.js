import axios from 'axios';
import { toast } from 'react-toastify';
import { endSession, getToken } from './session';

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:6001/api',
});

instance.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// When the login has expired, go back to the login page.
instance.interceptors.response.use((response) => response, (error) => {
  if (error.response?.status === 401 && getToken()) {
    endSession();
    toast.dismiss();
  }
  return Promise.reject(error);
});

export const errorMessage = (error) => error.response?.data?.message
  || (error.isAxiosError ? 'Cannot reach the server' : error.message);

export default instance;
