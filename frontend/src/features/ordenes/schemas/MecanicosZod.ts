import { z } from "zod";

export const MecanicosZod = z.object({
  mecanicos: z
    .array(z.string())
    .max(5, "No se pueden asignar más de 5 mecánicos"),
});

export type OrdenMecanicosForm = z.infer<typeof MecanicosZod>;
