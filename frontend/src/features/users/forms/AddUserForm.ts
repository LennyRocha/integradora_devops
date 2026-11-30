import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserZod } from "../schemas/UserZod";

export default function useAddUserForm() {
  const AddUserFormState = useForm({
    resolver: zodResolver(UserZod),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      nombre: undefined,
      apellidoP: undefined,
      apellidoM: undefined,
      telefono: undefined,
      rol: "mecanico",
      correo: undefined,
    },
    shouldUnregister: false,
    criteriaMode: "all",
    delayError: 500,
  });
  return AddUserFormState;
}
