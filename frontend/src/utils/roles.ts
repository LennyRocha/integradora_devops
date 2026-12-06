import type { Rol } from "../types/Rol";

type Props = {
  value: Rol;
  lable: string;
};

export const roles: Props[] = [
  {
    value: "administrador",
    lable: "Administrador",
  },
  {
    value: "recepcionista",
    lable: "Recepcionista",
  },
  {
    value: "mecanico",
    lable: "Mecánico",
  },
];
