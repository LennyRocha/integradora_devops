import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MecanicosZod } from "../schemas/MecanicosZod";

export default function useOrdenMecanicoForm(
  mecanicos: string[],
) {
  return useForm({
    resolver: zodResolver(MecanicosZod),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      mecanicos,
    },
    shouldUnregister: false,
    criteriaMode: "all",
    delayError: 500,
  });
}
