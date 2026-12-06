import type { ClienteType } from "../../clientes/types/Cliente";
import type { Refaccion } from "../../refacciones/types/Refaccion";
import type { ServicioType } from "../../servicios/types/Servicio";
import type { Mecanico } from "../../users/types/Mecanico";
import type { Diagnostico } from "./Diagnostico";
import type { FotoExpediente } from "./FotoExpediente";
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
  mecanicosAsignados: Mecanico[];
  servicios: ServicioType[];
  refacciones: Refaccion[];
  fotosExpediente: FotoExpediente[];
  fechaEntrega?: Date;
  createdAt: string;
  updatedAt: string;
  diagnostico: Diagnostico;
};
