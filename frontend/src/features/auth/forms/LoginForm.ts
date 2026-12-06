import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoginZod } from "../schemas/LoginZod";

export default function useLoginForm() {
  const LoginFormState = useForm({
    resolver: zodResolver(LoginZod),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      correo: undefined,
      contrasena: undefined,
    },
    shouldUnregister: false,
    criteriaMode: "all",
    delayError: 500,
  });
  return LoginFormState;
}
