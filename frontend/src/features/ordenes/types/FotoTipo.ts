const FotoTipo = {
  RECEPCION: "recepcion",
  DIAGNOSTICO: "diagnostico",
  REPARACION: "reparacion",
  ENTREGA: "entrega",
} as const;

type FotoTipo = (typeof FotoTipo)[keyof typeof FotoTipo];

export default FotoTipo;
