import axios, {
  AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";
import { mapAxiosError } from "../utils/MapAxiosError";
import { refreshAccessToken } from "../features/auth/config/refreshAccessToken";

const url = import.meta.env.VITE_API_URL;

const apiProtected = axios.create({
  baseURL: url,
  timeout: 60000,
});

declare module "axios" {
  interface InternalAxiosRequestConfig {
    _retry?: boolean;
  }
}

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
      if (originalRequest._retry) {
        return Promise.reject(mapAxiosError(error));
      }

      originalRequest._retry = true;

      refreshAccessToken()
        .then((newAccessToken) => {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

          return apiProtected(originalRequest);
        })
        .catch((refreshError) => {
          throw mapAxiosError(refreshError);
        });
    }
    return Promise.reject(mapAxiosError(error));
  },
);

export default apiProtected;
