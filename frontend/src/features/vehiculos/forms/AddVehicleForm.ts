import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { VehiculoZod } from "../schemas/VehiculoZod";

export default function useAddVehicleForm() {
  const AddVehicleFormState = useForm({
    resolver: zodResolver(VehiculoZod),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      marca: undefined,
      modelo: undefined,
      ano: undefined,
      tipo: undefined,
    },
    shouldUnregister: false,
    criteriaMode: "all",
    delayError: 500,
  });
  return AddVehicleFormState;
}
