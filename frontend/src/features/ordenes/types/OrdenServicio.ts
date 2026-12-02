import type { ClienteType } from "../../clientes/types/Cliente";
import type { Refaccion } from "../../refacciones/types/Refaccion";
import type { ServicioType } from "../../servicios/types/Servicio";
import type { UsuarioType } from "../../users/types/Usuario";
import type { Diagnostico } from "./Diagnostico";
import type FotoTipo from "./FotoTipo";
import type OrdenEstado from "./OrdenEstado";

export type OrdenServicio = {
  _id: string;
  razonServicio: string;
  subtotal: number;
  qrToken: string;
  numOrden: string;
  estado: OrdenEstado;
  notas: string[];
  cliente: ClienteType;
  vehiculo: string;
  mecanicosAsignados: Partial<UsuarioType>[];
  servicios: ServicioType[];
  refacciones: Refaccion[];
  fotosExpediente: FotoTipo[];
  fechaEntrega?: Date;
  createdAt: string;
  updatedAt: string;
  diagnostico: Diagnostico;
};
