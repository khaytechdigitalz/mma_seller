import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import Cookies from 'js-cookie';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

const TOKEN_KEY = 'auth_token';

// Pages where a 401 must NOT trigger a redirect (avoids redirect loops and
// lets the login form show "invalid credentials" itself).
const PUBLIC_PATHS = ['/signin', '/signup', '/forgot-password', '/reset-password'];

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 15000,
});

const getToken = (): string | null =>
  Cookies.get(TOKEN_KEY) ||
  (typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null) ||
  null;

/** Remove every trace of the session. Call this from your Logout button too. */
export const clearAuth = () => {
  Cookies.remove(TOKEN_KEY, { path: '/' });
  Cookies.remove(TOKEN_KEY); // in case it was set without an explicit path
  if (typeof window !== 'undefined') {
    localStorage.removeItem(TOKEN_KEY);
    // Add any other persisted user data here, e.g.:
    // localStorage.removeItem('user');
  }
};

let isRedirecting = false; // several requests can fail with 401 at once

const redirectToSignin = (sessionExpired: boolean) => {
  if (typeof window === 'undefined' || isRedirecting) return;

  // Normalise "/signin/" -> "/signin" so trailingSlash configs don't break the check
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (PUBLIC_PATHS.includes(path)) return;

  isRedirecting = true;

  const next = encodeURIComponent(window.location.pathname + window.location.search);
  const query = `${sessionExpired ? 'expired=1&' : ''}next=${next}`;
  window.location.replace(`/signin?${query}`);
};

// Request Interceptor: Attach Auth Bearer Token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getToken();

    if (token) {
      // Use Axios headers handling safely
      if (config.headers && typeof config.headers.set === 'function') {
        config.headers.set('Authorization', `Bearer ${token}`);
      } else if (config.headers) {
        config.headers['Authorization'] = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

// Response Interceptor: Global Error & Auth Handling
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response) {
      const status = error.response.status;

      if (status === 401) {
        // Always log out and redirect, whether the token was missing, expired
        // or revoked. `hadToken` only decides which message the sign-in page shows.
        const hadToken = Boolean(getToken());

        clearAuth();
        redirectToSignin(hadToken);
      }

      if (status === 403) {
        console.warn('Access denied: You do not have the required permissions.');
      }
    }

    return Promise.reject(error);
  }
);