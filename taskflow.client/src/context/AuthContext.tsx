
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import type { ReactNode } from 'react';

import { authService } from '../services/authService';
import { taskService } from '../services/taskService';
import { ApiError } from '../services/api';

import type {
  LoginRequest,
  RegisterRequest,
} from '../types/auth';

interface AuthContextType {
  user: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
}

interface AuthProviderProps {
  children: ReactNode;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function restoreSession(): Promise<void> {
      const token = authService.getToken();

      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        // Ask the backend to verify the stored JWT.
        await taskService.getAll({
          page: 1,
          pageSize: 1,
        });

        setUser(authService.getEmail());
        setIsAuthenticated(true);
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          // The backend rejected the token.
          authService.logout();
          setUser(null);
          setIsAuthenticated(false);
        } else {
          // API unavailable or another unexpected failure.
          // Preserve the token so it can be checked again later.
          setUser(null);
          setIsAuthenticated(false);
        }
      } finally {
        setIsLoading(false);
      }
    }

    void restoreSession();
  }, []);

  async function login(data: LoginRequest): Promise<void> {
    const response = await authService.login(data);

    setUser(response.email);
    setIsAuthenticated(true);
  }

  async function register(data: RegisterRequest): Promise<void> {
    await authService.register(data);
  }

  function logout(): void {
    authService.logout();
    setUser(null);
    setIsAuthenticated(false);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
