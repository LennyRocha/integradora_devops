import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { VehiculoType } from "../types/Vehiculo";
import { VehiculoZod } from "../schemas/VehiculoZod";

export default function useUpdateVehicleForm(
  vehiculo: VehiculoType,
) {
  const UpdateVehicleFormState = useForm({
    resolver: zodResolver(VehiculoZod),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      marca: vehiculo.marca,
      modelo: vehiculo.modelo,
      ano: vehiculo.ano,
      tipo: vehiculo.tipo._id,
    },
    shouldUnregister: false,
    criteriaMode: "all",
    delayError: 500,
  });
  return UpdateVehicleFormState;
}
