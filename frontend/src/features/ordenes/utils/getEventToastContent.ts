import type { ServerEvent } from "../../../types/ServerEvent";

export const getEventToastContent = (
  event: ServerEvent,
): { title: string; description: string } => {
  switch (event) {
    case "orden.nueva":
      return {
        title: "Nueva orden de servicio",
        description:
          "Se ha creado una nueva orden de servicio.",
      };
    case "orden.estado":
      return {
        title: "Cambio de estado de orden",
        description:
          "El estado de una orden de servicio ha sido actualizado.",
      };
    case "orden.modificada":
      return {
        title: "Orden modificada",
        description:
          "Una orden de servicio ha sido modificada.",
      };
    case "orden.finalizada":
      return {
        title: "Orden finalizada",
        description:
          "Una orden de servicio ha sido finalizada.",
      };
    case "orden.diagnostico":
      return {
        title: "Diagnóstico agregado",
        description:
          "Se ha agregado un diagnóstico a una orden de servicio.",
      };
    case "orden.mecanicos":
      return {
        title: "Mecánicos asignados",
        description:
          "Se han asignado mecánicos a una orden de servicio.",
      };
    case "dashboard.estadisticas":
      return {
        title: "Estadísticas actualizadas",
        description:
          "Se han actualizado las estadísticas del dashboard.",
      };
    case "dashboard.movimientos":
      return {
        title: "Movimientos registrados",
        description:
          "Se han registrado nuevos movimientos en el dashboard.",
      };
  }
};
