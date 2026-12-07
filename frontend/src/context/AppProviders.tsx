//tsrc sirve para tipar los contextos de react, para que no haya errores de tipado

import type { ChildrenProps } from "../types/ChildProps";
import { AuthProvider } from "./AuthProvider";
import { NetworkProvider } from "./NetworkProvider";
import { QueryProvider } from "./QueryProvider";
import { ToastProvider } from "./ToastProvider";

export default function AppProviders({
  children,
}: Readonly<ChildrenProps>) {
  return (
    <NetworkProvider>
      <AuthProvider>
        <ToastProvider>
          <QueryProvider>{children}</QueryProvider>
        </ToastProvider>
      </AuthProvider>
    </NetworkProvider>
  );
}
