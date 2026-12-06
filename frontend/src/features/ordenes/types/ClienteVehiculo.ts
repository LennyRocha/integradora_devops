import type { VehiculoType } from "../../vehiculos/types/Vehiculo";

export type ClienteVehiculoType = {
  _id: string;
  placas: string;
  color: string;
  detallesReferencia: string;
  vehiculo: VehiculoType;
  createdAt: string;
  updatedAt: string;
  status: boolean;
};
