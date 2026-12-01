import { z } from "zod";

export const VehiculoClienteZod = z.object({
  color: z
    .string()
    .min(2, "El color debe tener al menos 2 caracteres")
    .max(
      20,
      "El color no puede tener más de 20 caracteres",
    ),
  placas: z
    .string()
    .regex(
      /^[A-Z]{3}\d{3}$/,
      "La placa debe tener el formato AAA999",
    ),
  detallesReferencia: z
    .string()
    .min(
      2,
      "Los detalles de referencia deben tener al menos 2 caracteres",
    )
    .max(
      50,
      "Los detalles de referencia no pueden tener más de 50 caracteres",
    ),
  vehiculo: z.string(), //ObjectId de la colección de vehículos
});

export type VehiculoClienteAddForm = z.infer<typeof VehiculoClienteZod>;

export type VehiculoClienteUpdateForm = Partial<VehiculoClienteAddForm>;
