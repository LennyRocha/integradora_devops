import type { TipoVehiculoType } from "./TipoVehiculo";

export type VehiculoType = {
  _id: string;
  marca: string;
  modelo: string;
  ano: number;
  tipo: TipoVehiculoType;
  createdAt: string;
  updatedAt: string;
  status: boolean;
};
