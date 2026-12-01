import { z } from "zod";

export const NotasZod = z.object({
  notas: z
    .array(
      z
        .string()
        .max(
          50,
          "La nota no puede tener más de 50 caracteres",
        ),
    )
    .max(10, "No se pueden agregar más de 10 notas"),
});

export type OrdenAddNotasForm = z.infer<typeof NotasZod>;
