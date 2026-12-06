import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { VehiculoClienteZod } from "../../vehiculos/schemas/VehiculoClienteZod";
import type { ClienteVehiculoType } from "../../ordenes/types/ClienteVehiculo";

export default function useUpdateClientVehicleForm(
  vehiculo: ClienteVehiculoType,
) {
  return useForm({
    resolver: zodResolver(VehiculoClienteZod),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      color: vehiculo.color,
      placas: vehiculo.placas,
      detallesReferencia: vehiculo.detallesReferencia,
      vehiculo: vehiculo.vehiculo._id,
    },
    shouldUnregister: false,
    criteriaMode: "all",
    delayError: 500,
  });
}
