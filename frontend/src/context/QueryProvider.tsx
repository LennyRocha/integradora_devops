import type { ChildrenProps } from "../types/ChildProps";
import {
  QueryClient,
  QueryClientProvider,
  QueryCache,
} from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import {
  ErrorDesconocido,
} from "../errors/FallaRed";
import { Navigate } from "react-router-dom";

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      toast.error(
        error.message ??
          "Ocurrió un error al procesar la solicitud. Por favor, intenta de nuevo.",
        { duration: 5000 },
      );
      if (error instanceof ErrorDesconocido)
        return <Navigate to={"/500"} replace />;
    },
  }),
  defaultOptions: {
    queries: {
      refetchOnReconnect: true,
      refetchOnWindowFocus: false,
      refetchOnMount: true,
      retryDelay: (attempt) =>
        Math.min(1000 * 2 ** attempt, 5000),
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 10,
    },
    mutations: {
      retry: false,
    },
  },
});

export function QueryProvider({
  children,
}: Readonly<ChildrenProps>) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
