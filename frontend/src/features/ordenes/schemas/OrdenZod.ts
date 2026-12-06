import { z } from "zod";

export const OrdenZod = z.object({
  razonServicio: z
    .string()
    .min(
      2,
      "La razón del servicio debe tener al menos 2 caracteres",
    )
    .max(
      100,
      "La razón del servicio no puede tener más de 100 caracteres",
    ),
  notas: z
    .array(
      z
        .string()
        .max(
          50,
          "La nota no puede tener más de 50 caracteres",
        ),
    )
    .max(10, "No se pueden agregar más de 10 notas")
    .optional(),
  vehiculo: z.string(), //ObjectId de la colección de vehículos
  cliente: z.string(), //ObjectId de la colección de clientes
});

export type OrdenAddForm = z.infer<typeof OrdenZod>;
