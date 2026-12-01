import axios from "axios";
import type { TokenResponse } from "../../../types/AuthPayloads";
import type { ApiResponse } from "../../../types/ApiResponse";
import { mapAxiosError } from "../../../utils/MapAxiosError";
import { ErrorAutenticacion } from "../../../errors/FallaRed";

const url = import.meta.env.VITE_API_URL;

export const refreshAccessToken = () =>
  new Promise((resolve, reject) => {
    const refreshToken =
      localStorage.getItem("refresh_token");
    if (refreshToken) {
      axios
        .post(`${url}/auth/refresh`, {
          refreshToken,
        })
        .then((response) => {
          const data =
            response.data as ApiResponse<TokenResponse>;
          const newAccessToken = data.data?.accessToken;
          const newRefreshToken = data.data?.refreshToken;
          localStorage.setItem(
            "access_token",
            newAccessToken!,
          );
          localStorage.setItem(
            "refresh_token",
            newRefreshToken!,
          );
          resolve(newAccessToken);
        })
        .catch((refreshError) => {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          localStorage.removeItem("user");
          window.history.replaceState(null, "", "/");
          window.location.href = "/";
          reject(mapAxiosError(refreshError));
        });
    } else {
      reject(
        new ErrorAutenticacion(
          401,
          "No se encontró el refresh token. Por favor, inicie sesión nuevamente.",
        ),
      );
    }
  });
