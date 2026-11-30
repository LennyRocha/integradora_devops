import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserZod } from "../schemas/UserZod";
import type { UsuarioType } from "../types/Usuario";

export default function useUpdateUserForm(
  user: UsuarioType,
) {
  const UpdateUserFormState = useForm({
    resolver: zodResolver(UserZod),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      nombre: user.nombre,
      apellidoP: user.apellidoP,
      apellidoM: user.apellidoM,
      telefono: user.telefono,
      correo: user.correo,
    },
    shouldUnregister: false,
    criteriaMode: "all",
    delayError: 500,
  });
  return UpdateUserFormState;
}
