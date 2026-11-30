import { z } from "zod";
export const ClienteZod = z.object({
  nombre: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(
      50,
      "El nombre no puede tener más de 50 caracteres",
    ),
  apellidoP: z
    .string()
    .min(2, "El apellido debe tener al menos 2 caracteres")
    .max(
      50,
      "El apellido no puede tener más de 50 caracteres",
    ),
  apellidoM: z
    .string()
    .trim()
    .transform((value) =>
      value === "" ? undefined : value,
    )
    .pipe(
      z
        .string()
        .min(
          2,
          "El apellido debe tener al menos 2 caracteres",
        )
        .max(
          50,
          "El apellido no puede tener más de 50 caracteres",
        )
        .optional(),
    ),
  telefono: z
    .string()
    .regex(
      /^\d{10}$/,
      "El número de teléfono debe tener 10 dígitos",
    ),
});

export type ClienteAddForm = z.infer<typeof ClienteZod>;

export type ClienteUpdateForm = Partial<ClienteAddForm>;
