import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ServicioZod } from "../schemas/ServicioZod";

export default function useAddServiceForm() {
  const AddServiceFormState = useForm({
    resolver: zodResolver(ServicioZod),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      nombre: undefined,
      descripcion: undefined,
      costo: undefined,
    },
    shouldUnregister: false,
    criteriaMode: "all",
    delayError: 500,
  });
  return AddServiceFormState;
}
