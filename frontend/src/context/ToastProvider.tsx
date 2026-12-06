/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Toaster } from "react-hot-toast";

type ToastPosition =
  | "top-center"
  | "top-left"
  | "top-right"
  | "bottom-center"
  | "bottom-left"
  | "bottom-right";

type ToastContextValue = {
  setToastReverseOrder: (value: boolean) => void;
  setToastPosition: (value: ToastPosition) => void;
  positions: ToastPosition[];
};

const TOAST_POSITIONS: ToastPosition[] = [
  "top-center",
  "top-left",
  "top-right",
  "bottom-center",
  "bottom-left",
  "bottom-right",
];

const ToastContext = createContext<
  ToastContextValue | undefined
>(undefined);

type ToastProviderProps = {
  children?: ReactNode;
};

export function ToastProvider({
  children,
}: Readonly<ToastProviderProps>) {
  const [toastReverseOrder, setToastReverseOrder] =
    useState(false);
  const [toastPosition, setToastPosition] =
    useState<ToastPosition>("bottom-left");
  const contextValue = useMemo(
    () => ({
      setToastReverseOrder,
      setToastPosition,
      positions: TOAST_POSITIONS,
    }),
    [setToastReverseOrder, setToastPosition],
  );

  return (
    <ToastContext.Provider value={contextValue}>
      <Toaster
        reverseOrder={toastReverseOrder}
        position={toastPosition}
      />
      {children}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error(
      "useToast must be used within ToastProvider",
    );
  }
  return context;
}
