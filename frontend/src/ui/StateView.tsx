import { DynamicIcon } from "lucide-react/dynamic";
import { motion } from "framer-motion";
import Button from "./Button";
import { type FallaRed } from "../errors/FallaRed";

type Props = {
  error: FallaRed;
  retryFunction?: () => void;
  isLoading?: boolean;
};

type ErrorIcon =
  | "shield-alert"
  | "clock-alert"
  | "wifi-off"
  | "bug"
  | "octagon-x"
  | "alert-triangle"
  | "file-x"
  | "hand"
  | "user-round-x"
  | "signpost-big"
  | "package-x"
  | "server-crash"
  | "globe-x"
  | "server-off";

export default function StateView({
  error,
  retryFunction,
  isLoading = false,
}: Readonly<Props>) {
  const title = getTille(error);
  const icon = getIcon(error);
  return (
    <motion.div
      className="w-full h-full min-h-[25dvh] flex items-center justify-center p-4 flex-col gap-2"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <DynamicIcon name={icon} size={48} />
      <h5>{`¡${title}!`}</h5>
      <h6 className="text-surface-400">
        {error.message ?? "Error desconocido"}
      </h6>
      {retryFunction && (
        <Button
          variant="secondary"
          onClick={retryFunction}
          size="small"
          isWaiting={isLoading}
          fullWidth={false}
          customWidth={""}
          iconName={undefined}
        >
          Reintentar
        </Button>
      )}
    </motion.div>
  );
}

function getTille(error: FallaRed): string {
  switch (error.tipo) {
    case "SIN_CONEXION":
      return "Sin conexión a internet";
    case "TIEMPO_AGOTADO":
      return "Tiempo de espera agotado";
    case "ERROR_SERVIDOR":
      return "Error en el servidor";
    case "PETICION_RECHAZADA":
      return "Petición rechazada";
    case "RECURSO_NO_ENCONTRADO":
      return "Recurso no encontrado";
    default:
      return "Error desconocido";
  }
}

function getIcon(error: FallaRed): ErrorIcon {
  switch (error.tipo) {
    case "SIN_CONEXION":
      return "wifi-off";
    case "TIEMPO_AGOTADO":
      return "clock-alert";
    case "ERROR_SERVIDOR":
      return "server-crash";
    case "PETICION_RECHAZADA":
      return "bug";
    case "RECURSO_NO_ENCONTRADO":
      return "file-x";
    default:
      return "alert-triangle";
  }
}
