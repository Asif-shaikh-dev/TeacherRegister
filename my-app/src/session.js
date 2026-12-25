// The admin's login. Kept for this browser tab, so refreshing the page does not log out.
import { useSyncExternalStore } from 'react';

const KEY = 'admin-token';
const listeners = new Set();
const tell = () => listeners.forEach((listener) => listener());
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getToken = () => sessionStorage.getItem(KEY);
export const startSession = (token) => { sessionStorage.setItem(KEY, token); tell(); };
export const endSession = () => { sessionStorage.removeItem(KEY); tell(); };
export const useLoggedIn = () => Boolean(useSyncExternalStore(subscribe, getToken));
