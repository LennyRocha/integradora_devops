import axios from "axios";
import type { TokenResponse } from "../../../types/AuthPayloads";
import type { ApiResponse } from "../../../types/ApiResponse";
import { mapAxiosError } from "../../../utils/MapAxiosError";
import { ErrorAutenticacion } from "../../../errors/FallaRed";

const url = import.meta.env.VITE_API_URL;

// Evita renovaciones simultáneas.
let refreshPromise: Promise<string> | null = null;

const closeSession = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("user");

  window.history.replaceState(null, "", "/");
  window.location.href = "/";
};

const performRefresh = async (): Promise<string> => {
  const accessToken = localStorage.getItem("access_token");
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
      {
        refreshToken,
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    const data =
      response.data as ApiResponse<TokenResponse>;

    const newAccessToken = data.data?.accessToken;
    const newRefreshToken = data.data?.refreshToken;

    if (!newAccessToken || !newRefreshToken) {
      throw new Error("Respuesta de renovación inválida.");
    }

    localStorage.setItem("access_token", newAccessToken);
    localStorage.setItem("refresh_token", newRefreshToken);

    return newAccessToken;
  } catch (error) {
    closeSession();
    throw mapAxiosError(error);
  }
};

export const refreshAccessToken = (): Promise<string> => {
  refreshPromise ??= performRefresh().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
};
