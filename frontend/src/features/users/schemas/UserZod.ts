import { z } from "zod";
export const UserZod = z.object({
  nombre: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(
      75,
      "El nombre no puede tener más de 75 caracteres",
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
  correo: z
    .email("El correo electrónico no es válido")
    .max(
      50,
      "El correo electrónico no puede tener más de 50 caracteres",
    ),
  telefono: z
    .string()
    .regex(
      /^\d{10}$/,
      "El número de teléfono debe tener 10 dígitos",
    )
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
  rol: z
    .enum(["administrador", "recepcionista", "mecanico"], {
      error:
        "El rol debe ser uno de los siguientes: administrador, recepcionista, mecanico",
    })
    .default("mecanico"),
  perfilFoto: z
    .instanceof(File)
    .refine(
      (file) =>
        ["image/jpeg", "image/png"].includes(file.type),
      "Solo se permiten imágenes JPG y PNG",
    )
    .refine(
      (file) => file.size <= 5 * 1024 * 1024,
      "La imagen no puede superar los 5 MB",
    )
    .nullable()
    .optional(),
});

export type UsuarioAddForm = z.infer<typeof UserZod>;

export type UsuarioUpdateForm = Partial<UsuarioAddForm>;
