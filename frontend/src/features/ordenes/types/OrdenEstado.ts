const OrdenEstado = {
  RECIBIDO: "recibido",
  PENDIENTE: "pendiente",
  DIAGNOSTICO: "en_diagnostico",
  REFACCIONES: "esperando_refacciones",
  LISTO: "listo",
  ENTREGADO: "entregado",
  CANCELADO: "cancelado",
} as const;

type OrdenEstado = (typeof OrdenEstado)[keyof typeof OrdenEstado];

export default OrdenEstado;
