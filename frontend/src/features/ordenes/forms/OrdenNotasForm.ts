import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { NotasZod } from "../schemas/NotasZod";

export default function useOrdenNotasForm(
  notas: string[],
) {
  return useForm({
    resolver: zodResolver(NotasZod),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      notas,
    },
    shouldUnregister: false,
    criteriaMode: "all",
    delayError: 500,
  });
}
