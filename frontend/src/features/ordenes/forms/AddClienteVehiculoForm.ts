import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { VehiculoClienteZod } from "../../vehiculos/schemas/VehiculoClienteZod";

export default function useAddClienteVehiculoForm() {
  return useForm({
    resolver: zodResolver(VehiculoClienteZod),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      color: undefined,
      placas: undefined,
      detallesReferencia: undefined,
      vehiculo: undefined,
    },
    shouldUnregister: false,
    criteriaMode: "all",
    delayError: 500,
  });
}
