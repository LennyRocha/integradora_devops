import { z } from "zod";
export const TipoVehiculoZod = z.object({
  tipo: z
    .string()
    .min(
      2,
      "El tipo de vehículo debe tener al menos 2 caracteres",
    )
    .max(
      25,
      "El tipo de vehículo no puede tener más de 25 caracteres",
    ),
});

export type TipoVehiculoForm = z.infer<typeof TipoVehiculoZod>;