import axios, { AxiosError } from "axios";
import { mapAxiosError } from "../utils/MapAxiosError";

const url = import.meta.env.VITE_API_URL;

const apiPublic = axios.create({
  baseURL: url,
  timeout: 60000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiPublic.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    return Promise.reject(mapAxiosError(error));
  },
);

export default apiPublic;
