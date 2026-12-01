import {
  EventStreamContentType,
  fetchEventSource,
  type EventSourceMessage,
} from "@microsoft/fetch-event-source";

import {
  ErrorFallido,
  ErrorReintento,
} from "../errors/FallaSSE";

import { ErrorAutenticacion } from "../errors/FallaRed";
import { refreshAccessToken } from "../features/auth/config/refreshAccessToken";
import type { SSEProps } from "../types/SseProps";

const api_url = import.meta.env.VITE_API_URL;

type ApiSSEProps = SSEProps & {
  signal?: AbortSignal;
};

export const ApiSSE = ({
  url,
  onopen,
  onmessage,
  onerror,
  onclose,
  signal,
}: ApiSSEProps) =>
  fetchEventSource(`${api_url}${url}`, {
    method: "GET",

    headers: {
      Accept: EventStreamContentType,
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    },

    signal,

    onopen: async (response) => {
      const contentType =
        response.headers.get("content-type");

      if (
        response.ok &&
        contentType?.startsWith(EventStreamContentType)
      ) {
        onopen();
        return;
      }

      if (response.status === 401) {
        try {
          await refreshAccessToken();
          throw new ErrorReintento();
        } catch {
          throw new ErrorAutenticacion(
            401,
            "La sesión ha expirado. Inicie sesión nuevamente.",
          );
        }
      }

      if (response.status === 403) {
        throw new ErrorAutenticacion(
          403,
          "No tienes permisos para establecer esta conexión.",
        );
      }

      if (
        response.status >= 400 &&
        response.status < 500 &&
        response.status !== 429
      ) {
        throw new ErrorFallido();
      }

      throw new ErrorReintento();
    },

    onmessage: (msg) => {
      if (msg.event === "FatalError") {
        throw new ErrorFallido(msg.data);
      }

      onmessage(msg);
    },

    onerror: (err) => {
      onerror(err);

      if (err instanceof ErrorFallido) {
        throw err;
      }

      // Reintento después de 5 segundos.
      return 5000;
    },

    onclose: () => {
      onclose();
      throw new ErrorReintento();
    },
  });
