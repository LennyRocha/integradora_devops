import { z } from "zod";
export const LoginZod = z.object({
  correo: z
    .email("El correo electrónico no es válido")
    .max(
      50,
      "El correo electrónico no puede tener más de 50 caracteres",
    ),
  contrasena: z
    .string()
    .min(
      8,
      "La contraseña debe tener al menos 8 caracteres",
    )
    .max(
      15,
      "La contraseña no puede tener más de 15 caracteres",
    )
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_])[A-Za-z\d\W_]{8,15}$/,
      "La contraseña debe contener al menos una letra mayúscula, una letra minúscula, un número y un carácter especial",
    ),
});

export type LoginForm = z.infer<typeof LoginZod>;
