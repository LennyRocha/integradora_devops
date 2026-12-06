import { z } from "zod";

export const PasswordZod = z
  .object({
    contraVieja: z
      .string()
      .min(8)
      .max(15)
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_])[A-Za-z\d\W_]{8,15}$/,
        "La contraseña actual no cumple los requisitos",
      ),
    contraNueva: z
      .string()
      .min(8)
      .max(15)
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_])[A-Za-z\d\W_]{8,15}$/,
        "La contraseña nueva no cumple los requisitos",
      ),
    contraConfirmada: z.string().min(8).max(15),
  })
  .superRefine((data, ctx) => {
    if (data.contraNueva !== data.contraConfirmada) {
      ctx.addIssue({
        code: "custom",
        message:
          "La confirmación no coincide con la nueva contraseña",
        path: ["contraConfirmada"],
      });
    }
  });

export type PasswordForm = z.infer<typeof PasswordZod>;
