import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ClienteZod } from "../schemas/ClienteZod";

export default function useAddClientForm() {
  const AddClientFormState = useForm({
    resolver: zodResolver(ClienteZod),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      nombre: undefined,
      apellidoP: undefined,
      apellidoM: undefined,
      telefono: undefined,
    },
    shouldUnregister: false,
    criteriaMode: "all",
    delayError: 500,
  });
  return AddClientFormState;
}
