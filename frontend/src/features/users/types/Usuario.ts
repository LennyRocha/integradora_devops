import type { ServerImagen } from "../../../types/ServerImagen";

export type UsuarioType = {
  _id: string;
  nombre: string;
  apellidoP: string;
  apellidoM?: string;
  correo: string;
  telefono?: string;
  rol: string;
  perfilFoto?: ServerImagen;
  createdAt: string;
  updatedAt: string;
  status: boolean;
  nombreCompleto?: string;
};
