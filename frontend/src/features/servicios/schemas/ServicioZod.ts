import { z } from "zod";
export const ServicioZod = z.object({
  nombre: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(
      50,
      "El nombre no puede tener más de 50 caracteres",
    ),
  descripcion: z
    .string()
    .min(
      2,
      "La descripción debe tener al menos 2 caracteres",
    )
    .max(
      100,
      "La descripción no puede tener más de 100 caracteres",
    ),
  costo: z
    .number({
      error: "El costo es requerido",
    })
    .min(1, "El costo no puede ser negativo ni cero")
    .max(
      999999.99,
      "El costo no puede ser mayor a 999,999.99",
    ),
});

export type ServicioAddForm = z.infer<typeof ServicioZod>;

export type ServicioUpdateForm = Partial<ServicioAddForm>;
