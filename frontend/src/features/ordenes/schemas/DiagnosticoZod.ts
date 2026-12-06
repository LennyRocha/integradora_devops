import { z } from "zod";

export const DiagnosticoZod = z.object({
  resumen: z
    .string()
    .min(
      2,
      "El resumen del diagnóstico debe tener al menos 2 caracteres",
    )
    .max(
      100,
      "El resumen del diagnóstico no puede tener más de 100 caracteres",
    ),
  observaciones: z
    .array(
      z
        .string()
        .max(
          50,
          "La observación no puede tener más de 50 caracteres",
        ),
    )
    .max(10, "No se pueden agregar más de 10 observaciones")
    .optional(),
  cargoAdicional: z
    .number({
      error: "El cargo adicional debe ser un número válido",
    })
    .min(
      1,
      "El cargo adicional no puede ser negativo ni cero",
    )
    .max(
      999999.99,
      "El cargo adicional no puede ser mayor a 999,999.99",
    )
    .optional()
    .nullable(),
});

export type DiagnosticoForm = z.infer<
  typeof DiagnosticoZod
>;
