import { z } from "zod";

export const VehiculoZod = z.object({
  marca: z
    .string()
    .min(2, "La marca debe tener al menos 2 caracteres")
    .max(
      25,
      "La marca no puede tener más de 25 caracteres",
    ),
  modelo: z
    .string()
    .min(2, "El modelo debe tener al menos 2 caracteres")
    .max(
      25,
      "El modelo no puede tener más de 25 caracteres",
    ),
  ano: z
    .number({
      error: "El año debe ser un número",
    })
    .int("El año debe ser entero")
    .min(1950, "El año mínimo es 1950")
    .max(
      new Date().getFullYear(),
      `El año máximo es ${new Date().getFullYear()}`,
    ),
  tipo: z.string(), //ObjectId de la colección de tipos de vehículos
});

export type VehiculoAddForm = z.infer<typeof VehiculoZod>;

export type VehiculoUpdateForm = Partial<VehiculoAddForm>;
