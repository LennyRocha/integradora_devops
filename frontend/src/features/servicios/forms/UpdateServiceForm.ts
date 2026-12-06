import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ServicioType } from "../types/Servicio";
import { ServicioZod } from "../schemas/ServicioZod";

export default function useUpdateServiceForm(
  service: ServicioType,
) {
  const UpdateServiceFormState = useForm({
    resolver: zodResolver(ServicioZod),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      nombre: service.nombre,
      descripcion: service.descripcion,
      costo: service.costo,
    },
    shouldUnregister: false,
    criteriaMode: "all",
    delayError: 500,
  });
  return UpdateServiceFormState;
}
