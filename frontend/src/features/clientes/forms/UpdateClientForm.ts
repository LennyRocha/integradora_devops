import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ClienteType } from "../types/Cliente";
import { ClienteZod } from "../schemas/ClienteZod";

export default function useUpdateClientForm(
  cliente: ClienteType,
) {
  const UpdateClientFormState = useForm({
    resolver: zodResolver(ClienteZod),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      nombre: cliente.nombre,
      apellidoP: cliente.apellidoP,
      apellidoM: cliente.apellidoM ?? "",
      telefono: cliente.telefono,
    },
    shouldUnregister: false,
    criteriaMode: "all",
    delayError: 500,
  });
  return UpdateClientFormState;
}
