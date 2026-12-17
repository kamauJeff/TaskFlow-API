
import { api } from './api';

import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
} from '../types/auth';

const TOKEN_KEY = 'taskflow_token';
const EMAIL_KEY = 'taskflow_email';

interface RegisterResponse {
  message: string;
}

export const authService = {
  async register(data: RegisterRequest): Promise<RegisterResponse> {
    return api.post<RegisterResponse>('/Auth/register', data);
  },

  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/Auth/login', data);

    localStorage.setItem(TOKEN_KEY, response.token);
    localStorage.setItem(EMAIL_KEY, response.email);

    return response;
  },

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EMAIL_KEY);
  },

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },

  getEmail(): string | null {
    return localStorage.getItem(EMAIL_KEY);
  },

  isAuthenticated(): boolean {
    return Boolean(this.getToken());
  },
};
