import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  PasswordZod,
  type PasswordForm,
} from "../schemas/PasswordZod";

export default function useUpdatePasswordForm() {
  return useForm<PasswordForm>({
    resolver: zodResolver(PasswordZod),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: {
      contraVieja: "",
      contraNueva: "",
      contraConfirmada: "",
    },
  });
}
