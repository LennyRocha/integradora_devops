export type ServerEvent =
  | "orden.nueva"
  | "orden.estado"
  | "orden.modificada"
  | "orden.finalizada"
  | "orden.diagnostico"
  | "orden.mecanicos"
  | "dashboard.estadisticas"
  | "dashboard.movimientos";
