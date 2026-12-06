/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ChildrenProps } from "../types/ChildProps";

type NetworkContextValue = {
  isOnline: boolean;
};

const NetworkContext = createContext<
  NetworkContextValue | undefined
>(undefined);

export function NetworkProvider({
  children,
}: Readonly<ChildrenProps>) {
  const [isOnline, setIsOnline] = useState(
    navigator.onLine,
  );
  const handleOnline = () => setIsOnline(true);
  const handleOffline = () => setIsOnline(false);
  useEffect(() => {
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const contextValue: NetworkContextValue = useMemo(() => {
    return {
      isOnline,
    };
  }, [isOnline]);

  return (
    <NetworkContext.Provider value={contextValue}>
      {children}
    </NetworkContext.Provider>
  );
}

export function useNetwork() {
  const context = useContext(NetworkContext);
  if (!context) {
    throw new Error(
      "useNetwork must be used within NetworkProvider",
    );
  }
  return context;
}
