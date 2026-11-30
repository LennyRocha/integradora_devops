import type { UsuarioType } from "../../users/types/Usuario";

export type BitacoraType = {
  _id: string;
  usuario: Partial<UsuarioType>;
  accion: string;
  createdAt: string;
  ipOrigen: string;
  tipo: "INSERT" | "UPDATE" | "DELETE";
};
