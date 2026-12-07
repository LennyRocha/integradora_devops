import type { OrdenServicio } from "../features/ordenes/types/OrdenServicio";
import type { TableroSection } from "../features/ordenes/types/TableroSection";

export type OrdenCard = {
  tag: TableroSection;
  orden: OrdenServicio;
};
