import type { ServerEvent } from "./ServerEvent";

export type DashboardEvent = {
  event: ServerEvent;
  data: {
    success: boolean;
    count: number;
    kpi: "ordenes" | "clientes" | "personal" | "ingresos";
  };
};
