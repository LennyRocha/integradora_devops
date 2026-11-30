import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { TipoVehiculoZod } from "../schemas/TipoVehiculoZod";

export default function useVehicleTypeForm() {
  const VehicleTypeFormState = useForm({
    resolver: zodResolver(TipoVehiculoZod),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      tipo: undefined,
    },
    shouldUnregister: false,
    criteriaMode: "all",
    delayError: 500,
  });
  return VehicleTypeFormState;
}
