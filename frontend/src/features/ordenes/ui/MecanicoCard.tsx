import { useNavigate, useLocation } from "react-router-dom";
import OrdenEstadoSpan from "./OrdenEstadoSpan";
import type { OrdenServicio } from "../types/OrdenServicio";
import Button from "../../../ui/Button";
import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import toast from "react-hot-toast";
import apiProtected from "../../../api/ApiProtected";
import type { FallaRed } from "../../../errors/FallaRed";
import type { EstadoMutationProps } from "../types/EstadoMutationProps";
import OrdenEstado from "../types/OrdenEstado";
import useModal from "../../../hooks/useModal";
import DiagnosticoModal from "../components/DiagnosticoModal";

type Props = {
  orden: OrdenServicio;
};

const MecanicoCardView = ({ orden }: Readonly<Props>) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const vehiculos = orden.cliente.vehiculos;
  const vehiculo = vehiculos.find(
    (v) => v._id === orden.vehiculo,
  );
  const vehiculoText = vehiculo
    ? `${vehiculo.vehiculo.marca} ${vehiculo.vehiculo.modelo} ${vehiculo.vehiculo.ano}`
    : "No disponible";

  const client = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ id, newEstado }: EstadoMutationProps) =>
      apiProtected.patch(`/ordenes/status/${id}`, {
        estado: newEstado,
      }),
    onSuccess: (response) => {
      client
        .invalidateQueries({
          queryKey: ["ordenes:mecanico"],
        })
        .catch(console.error);
      toast.success(`!${response.data.message}!`);
    },
    onError: (error: FallaRed) => {
      toast.error(`!${error.message}!`);
    },
  });

  const modal = useModal();

  return (
    <div className="w-full p-4 border rounded-md border-surface-700 bg-background-900 flex flex-col items-center justify-center gap-1">
      <span className="text-lg font-semibold text-foreground-500 text-left w-full">
        Órden #{orden.numOrden}
      </span>
      <small className="text-left w-full text-surface-400 font-light">
        {orden.cliente.nombreCompleto}
      </small>
      <small className="text-left w-full text-surface-400 font-light">
        {vehiculoText}
      </small>
      <div className="flex items-center justify-start w-full">
        <OrdenEstadoSpan estado={orden.estado} />
      </div>
      <div className="flex gap-2 items-center justify-between w-full">
        {orden.estado === "pendiente" && (
          <Button
            size="medium"
            onClick={() =>
              mutation.mutate({
                id: orden._id,
                newEstado: OrdenEstado.DIAGNOSTICO,
              })
            }
            fullWidth
            isWaiting={mutation.status === "pending"}
          >
            Atender
          </Button>
        )}
        {orden.estado === "en_diagnostico" && (
          <Button
            size="medium"
            onClick={() => modal.openModal(orden._id)}
            fullWidth
          >
            Diagnóstico
          </Button>
        )}
        <Button
          size="medium"
          onClick={() =>
            navigate(`/mecanico/ordenes/${orden._id}`, {
              state: { from: pathname },
            })
          }
          fullWidth
          variant="cta"
        >
          Ver
        </Button>
      </div>
      <DiagnosticoModal
        open={modal.isOpen}
        close={modal.closeModal}
        id={orden._id}
      />
    </div>
  );
};

export default MecanicoCardView;
