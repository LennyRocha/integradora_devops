import { z } from "zod";

export const MecanicosZod = z.object({
  mecanicos: z
    .array(z.string())
    .max(5, "No se pueden asignar más de 5 mecánicos"),
});

export type OrdenAddMecanicosForm = z.infer<typeof MecanicosZod>;
