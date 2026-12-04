import type OrdenEstado from "../types/OrdenEstado";

type Props = { estado: OrdenEstado };

const OrdenEstadoSpan = ({ estado }: Props) => {
  const color: Record<OrdenEstado, string> = {
    recibido: "text-orange-500 bg-orange-900/20",
    pendiente: "text-yellow-500 bg-yellow-900/20",
    en_diagnostico: "text-blue-500 bg-blue-900/20",
    esperando_refacciones:
      "text-purple-500 bg-purple-900/20",
    listo: "text-green-500 bg-green-900/20",
    entregado: "text-lime-500 bg-lime-900/20",
    cancelado: "text-red-500 bg-red-900/20",
  };
  let text = estado.toPascalCase();
  if (estado === "pendiente") text = "Asignada";
  if (estado === "esperando_refacciones")
    text = "Pendiente";
  if (estado === "en_diagnostico") text = "En diagnóstico";
  return (
    <span
      className={
        color[estado] +
        " font-semibold text-sm capitalize p-1.5 rounded-md text-left transition-colors duration-300 ease-out"
      }
    >
      {text}
    </span>
  );
};

export default OrdenEstadoSpan;
