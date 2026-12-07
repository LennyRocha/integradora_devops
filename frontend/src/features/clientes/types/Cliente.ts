import type { ClienteVehiculoType } from "../../ordenes/types/ClienteVehiculo";

export type ClienteType = {
  _id: string;
  nombre: string;
  apellidoP: string;
  apellidoM?: string;
  telefono: string;
  vehiculos: ClienteVehiculoType[];
  createdAt: string;
  updatedAt: string;
  status: boolean;
  nombreCompleto?: string;
};
