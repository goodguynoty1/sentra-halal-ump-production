import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { api } from "../services/api";
import { SESSION_EXPIRED_EVENT } from "../services/http";
import { IUser } from "../types";

interface AuthContextType {
  user: IUser | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<any>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Hanya data tampilan (id, username, peran) yang disimpan di browser, BUKAN token.
// Token sesi ada di cookie HttpOnly yang diatur server dan tidak bisa dibaca JavaScript.
const USER_CACHE_KEY = "sh_user";

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<IUser | null>(() => {
    try {
      const raw = localStorage.getItem(USER_CACHE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const clearSession = () => {
    localStorage.removeItem(USER_CACHE_KEY);
    setUser(null);
  };

  useEffect(() => {
    // Sisa sistem lama: token tidak lagi disimpan di browser.
    localStorage.removeItem("sh_token");

    const initializeAuth = async () => {
      // Hanya perlu bertanya ke server jika browser ini pernah login.
      if (localStorage.getItem(USER_CACHE_KEY)) {
        try {
          const currentUser = await api.getCurrentUser();
          setUser(currentUser);
          localStorage.setItem(USER_CACHE_KEY, JSON.stringify(currentUser));
        } catch {
          clearSession();
        }
      }
      setLoading(false);
    };
    initializeAuth();

    // Sesi berakhir saat sedang memakai panel -> kembali ke halaman login
    window.addEventListener(SESSION_EXPIRED_EVENT, clearSession);
    return () =>
      window.removeEventListener(SESSION_EXPIRED_EVENT, clearSession);
  }, []);

  const login = async (username: string, password: string) => {
    setLoading(true);
    try {
      const data = await api.login(username, password);
      localStorage.setItem(USER_CACHE_KEY, JSON.stringify(data.user));
      setUser(data.user);
      setLoading(false);
      return data;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const logout = () => {
    api.logout().catch(() => {}); // server menghapus cookie sesi
    clearSession();
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{ user, loading, login, logout, isAuthenticated }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
