import axios, {
  AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";
import { mapAxiosError } from "../utils/MapAxiosError";
import type { ApiResponse } from "../types/ApiResponse";
import type { TokenResponse } from "../types/AuthPayloads";

const url = import.meta.env.VITE_API_URL;

const apiProtected = axios.create({
  baseURL: url,
  timeout: 60000,
});

apiProtected.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");

    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

apiProtected.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const originalRequest =
      error.config as InternalAxiosRequestConfig;
    if (error.response?.status === 401) {
      return new Promise((resolve, reject) => {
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
              const newAccessToken =
                data.data?.accessToken;
              const newRefreshToken =
                data.data?.refreshToken;
              localStorage.setItem(
                "access_token",
                newAccessToken!,
              );
              localStorage.setItem(
                "refresh_token",
                newRefreshToken!,
              );
              // Reintentar la solicitud original con el nuevo token
              originalRequest.headers["Authorization"] =
                `Bearer ${newAccessToken}`;
              resolve(axios(originalRequest));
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
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          localStorage.removeItem("user");
          window.history.replaceState(null, "", "/");
          window.location.href = "/";
          reject(mapAxiosError(error));
        }
      });
    }
    return Promise.reject(mapAxiosError(error));
  },
);

export default apiProtected;
