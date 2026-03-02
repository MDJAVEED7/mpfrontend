import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';

import { User, login as apiLogin, register as apiRegister } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// =======================
// AUTH PROVIDER
// =======================
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session on app load
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const storedUser = localStorage.getItem('user');

    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
    }

    setIsLoading(false);
  }, []);

  // =======================
  // LOGIN
  // =======================
  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const { token, user } = await apiLogin(email, password);

      localStorage.setItem('auth_token', token);
      localStorage.setItem('user', JSON.stringify(user));

      setUser(user);
    } finally {
      setIsLoading(false);
    }
  };

  // =======================
  // REGISTER
  // =======================
  const register = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const { token, user } = await apiRegister(email, password);

      localStorage.setItem('auth_token', token);
      localStorage.setItem('user', JSON.stringify(user));

      setUser(user);
    } finally {
      setIsLoading(false);
    }
  };

  // =======================
  // LOGOUT
  // =======================
  const logout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// =======================
// CUSTOM HOOK
// =======================
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;