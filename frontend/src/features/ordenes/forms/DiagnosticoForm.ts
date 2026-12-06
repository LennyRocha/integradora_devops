import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { DiagnosticoZod } from "../schemas/DiagnosticoZod";

export default function useDiagnosticoForm() {
  return useForm({
    resolver: zodResolver(DiagnosticoZod),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      observaciones: undefined,
      resumen: undefined,
      cargoAdicional: undefined,
    },
    shouldUnregister: false,
    criteriaMode: "all",
    delayError: 500,
  });
}
