import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { OrdenZod } from "../schemas/OrdenZod";

export default function useAddOrdenForm() {
  return useForm({
    resolver: zodResolver(OrdenZod),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      razonServicio: undefined,
      notas: [],
      vehiculo: undefined,
      cliente: undefined,
    },
    shouldUnregister: false,
    criteriaMode: "all",
    delayError: 500,
  });
}
