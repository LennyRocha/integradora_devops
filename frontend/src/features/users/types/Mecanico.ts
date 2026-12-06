import type { UsuarioType } from "./Usuario";

export type Mecanico = Pick<
  UsuarioType,
  | "_id"
  | "nombre"
  | "apellidoP"
  | "apellidoM"
  | "correo"
  | "nombreCompleto"
  | "perfilFoto"
>;
