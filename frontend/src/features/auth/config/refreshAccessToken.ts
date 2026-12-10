import axios from "axios";
import type { TokenResponse } from "../../../types/AuthPayloads";
import type { ApiResponse } from "../../../types/ApiResponse";
import { mapAxiosError } from "../../../utils/MapAxiosError";
import { ErrorAutenticacion } from "../../../errors/FallaRed";
import toast from "react-hot-toast";

const url = import.meta.env.VITE_API_URL;
const base = import.meta.env.VITE_FRONTEND_BASE;

// Evita renovaciones simultáneas.
let refreshPromise: Promise<string> | null = null;

const closeSession = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("user");

  window.history.replaceState(null, "", base);
  window.location.href = base;

  toast("¡Sesión expirada!", {
    icon: "🔒",
  });
};

const performRefresh = async (): Promise<string> => {
  const refreshToken =
    localStorage.getItem("refresh_token");

  if (!refreshToken) {
    closeSession();

    throw new ErrorAutenticacion(
      401,
      "No se encontró el refresh token. Inicie sesión nuevamente.",
    );
  }

  try {
    // Axios global: no pasa por los interceptores de apiProtected.
    const response = await axios.post(
      `${url}/auth/refresh`,
      { refreshToken },
    );

    const data =
      response.data as ApiResponse<TokenResponse>;

    const newAccessToken = data.data?.accessToken;

    if (!newAccessToken) {
      throw new Error("Respuesta de renovación inválida.");
    }

    localStorage.setItem("access_token", newAccessToken);
    return newAccessToken;
  } catch (error: unknown) {
    if (axios.isCancel(error)) {
      throw error;
    }

    console.error(
      "Error al renovar el token de acceso:",
      error,
    );
    if (axios.isAxiosError(error)) {
      if (!error.response) {
        // Error de red, timeout o conexión interrumpida.
        // No cerrar sesión.
        throw error;
      }

      if (error.response.status === 401) {
        closeSession();

        throw new ErrorAutenticacion(
          401,
          "La sesión ha expirado. Inicie sesión nuevamente.",
        );
      }
    }
    throw mapAxiosError(error);
  }
};

export const refreshAccessToken = (): Promise<string> => {
  refreshPromise ??= performRefresh().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
};
