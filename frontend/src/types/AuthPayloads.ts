import type { ServerImagen } from "./ServerImagen";

export type TokenResponse = {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  usuarioResponse: UserTokenResponse;
};

export type UserTokenResponse = {
  id: string;
  nombre: string;
  apellidoP: string;
  apellidoM: string;
  correo: string;
  rol: string;
  perfilFoto: ServerImagen;
};
