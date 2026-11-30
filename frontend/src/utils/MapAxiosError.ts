import axios from "axios";
import {
  ErrorAutenticacion,
  ErrorDesconocido,
  ErrorServidor,
  FallaRed,
  RecursoNoEncontrado,
  RespuestaInvalida,
  SinConexion,
  TiempoAgotado,
} from "../errors/FallaRed";
import type { ApiResponse } from "../types/ApiResponse";

export const mensajes: Record<number, string> = {
  400: "Petición incorrecta",
  401: "No autorizado / sesión expirada",
  403: "Acceso denegado",
  404: "Recurso no encontrado",
  409: "Conflicto con el estado actual del recurso",
  500: "Error interno del servidor",
  502: "Error de puerta de enlace",
  503: "Servicio no disponible",
  504: "Tiempo de espera agotado",
};

export function mapAxiosError(error: unknown): FallaRed {
  if (!axios.isAxiosError(error)) {
    return new ErrorDesconocido();
  }

  // 1️⃣ Timeout
  if (
    error.code === "ECONNABORTED" ||
    error.code === "ETIMEDOUT"
  ) {
    return new TiempoAgotado();
  }

  // 2️⃣ Error de conexión / sin red
  if (
    error.message?.toLowerCase().includes("network error")
  ) {
    return new SinConexion();
  }

  // 4️⃣ Petición enviada pero sin respuesta
  if (!error.request) {
    return new TiempoAgotado();
  }

  // 5️⃣ No se recibió respuesta del servidor y no hay información adicional
  if (!error.response) {
    return new SinConexion();
  }

  // 3️⃣ Error con respuesta del servidor
  const response = error.response;
  const body = response.data as Partial<ApiResponse<null>>;

  const status = response.status;
  const message = body.message ?? "Error en la solicitud.";

  if (status === 401 || status === 403) {
    return new ErrorAutenticacion(status, message);
  }

  if (status === 404) {
    return new RecursoNoEncontrado(message);
  }

  if (status >= 500) {
    return new ErrorServidor(status);
  }

  // 5️⃣ Se recibió una respuesta del servidor pero no es válida o contiene errores
  return new RespuestaInvalida(
    message,
    body.errors == null
      ? null
      : Object.entries(body.errors).reduce<
          Record<string, string[]>
        >((errors, [key, value]) => {
          if (
            Array.isArray(value) &&
            value.every(
              (item): item is string =>
                typeof item === "string",
            )
          ) {
            errors[key] = value;
          }
          return errors;
        }, {}),
    body.error ?? null,
  );
}
