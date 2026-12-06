/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { ChildrenProps } from "../types/ChildProps";
import type { UserTokenResponse } from "../types/AuthPayloads";
import type { Rol } from "../types/Rol";

type AuthContextValue = {
  token: string | null;
  refreshToken: string | null;
  user: UserTokenResponse | null;
  isAuthenticated: boolean;
  setAuthToken: (token: string | null) => void;
  setAuthRefreshToken: (token: string | null) => void;
  setAuthUser: (user: UserTokenResponse | null) => void;
  hasRole(role: Rol): boolean;
  logout: () => void;
};

const AuthContext = createContext<
  AuthContextValue | undefined
>(undefined);

export function AuthProvider({
  children,
}: Readonly<ChildrenProps>) {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("access_token"),
  );
  const [refreshToken, setRefreshToken] = useState<
    string | null
  >(localStorage.getItem("refresh_token"));
  const [user, setUser] =
    useState<UserTokenResponse | null>(
      JSON.parse(localStorage.getItem("user") || "null"),
    );

  const isAuthenticated =
    !!token && !!user && !!refreshToken;

  const hasRole = useCallback(
    (role: Rol): boolean => {
      if (!user) return false;
      return user.rol === role;
    },
    [user],
  );

  const setAuthToken = useCallback(
    (newToken: string | null) => {
      if (newToken) {
        localStorage.setItem("access_token", newToken);
        setToken(newToken);
      } else {
        localStorage.removeItem("access_token");
        setToken(null);
      }
    },
    [],
  );

  const setAuthRefreshToken = useCallback(
    (newToken: string | null) => {
      if (newToken) {
        localStorage.setItem("refresh_token", newToken);
        setRefreshToken(newToken);
      } else {
        localStorage.removeItem("refresh_token");
        setRefreshToken(null);
      }
    },
    [],
  );

  const setAuthUser = useCallback(
    (newUser: UserTokenResponse | null) => {
      if (newUser) {
        localStorage.setItem(
          "user",
          JSON.stringify(newUser),
        );
        setUser(newUser);
      } else {
        localStorage.removeItem("user");
        setUser(null);
      }
    },
    [],
  );

  const logout = useCallback(() => {
    setAuthToken(null);
    setAuthRefreshToken(null);
    setAuthUser(null);
  }, [setAuthToken, setAuthRefreshToken, setAuthUser]);

  const contextValue: AuthContextValue = useMemo(() => {
    return {
      token,
      refreshToken,
      user,
      isAuthenticated,
      setAuthToken,
      setAuthRefreshToken,
      setAuthUser,
      hasRole,
      logout,
    };
  }, [
    token,
    refreshToken,
    user,
    isAuthenticated,
    setAuthToken,
    setAuthRefreshToken,
    setAuthUser,
    hasRole,
    logout,
  ]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error(
      "use Auth must be used within  AuthProvider",
    );
  }
  return context;
}
