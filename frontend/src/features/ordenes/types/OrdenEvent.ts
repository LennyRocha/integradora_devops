export type OrdenEvent = {
  event:
    | "orden.nueva"
    | "orden.estado"
    | "orden.modificada"
    | "orden.finalizada"
    | "orden.diagnostico"
    | "orden.mecanicos"
    | "dashboard.estadisticas"
    | "dashboard.movimientos";
    data: {
        modified: boolean;
        ordenId: string;
        diagnosticoId?: string;
        by: string;
        newEstado?: string;
    }
};
