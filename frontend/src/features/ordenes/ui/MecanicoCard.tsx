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
import {
  CarFront,
  ClipboardList,
  EllipsisVertical,
  LoaderCircle,
} from "lucide-react";
import React from "react";
import useWatchResize from "../../../hooks/useWatchResize";
import {
  Dropdown,
  DropdownParent,
} from "../../../ui/Dropdown";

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

  const color: Record<OrdenEstado, string> = {
    recibido: "bg-orange-500",
    pendiente: "bg-yellow-500",
    en_diagnostico: "bg-blue-500",
    esperando_refacciones: "bg-purple-500",
    listo: "bg-green-500",
    entregado: "bg-lime-500",
    cancelado: "bg-red-500",
  };

  const isSm = useWatchResize({
    pixeles: 640,
    metrica: "max",
  });

  const [dropdownVisible, setDropdownVisible] =
    React.useState(false);

  React.useEffect(() => {
    const handleClickDropdownOutside = (
      event: MouseEvent,
    ) => {
      const dd = document.getElementById(
        `card_dd_${orden._id}`,
      );
      const target = event.target as Node;

      if (dd && !dd.contains(target)) {
        setDropdownVisible(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickDropdownOutside,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickDropdownOutside,
      );
    };
  }, [orden._id]);

  const ref = React.useRef<HTMLButtonElement>(null);

  return (
    <div className="w-full border rounded-md border-surface-700 bg-background-900 flex flex-row items-center justify-between">
      <div
        className={`h-full w-2 ${color[orden.estado]} rounded-l-md`}
      ></div>
      <div className="w-full p-4 flex flex-col items-center justify-center gap-1">
        <div className="flex gap-2 items-center justify-between w-full">
          <ClipboardList
            className="text-primary-600 p-2 rounded bg-primary-900/20 shrink-0"
            size={36}
          />
          <div className="flex flex-col items-start justify-center w-full">
            <span className="text-md font-semibold text-foreground-500 text-left">
              Órden #{orden.numOrden}
            </span>
            <span className="text-xs font-medium text-foreground-500 text-left text-surface-400">
              Recibida{" "}
              {new Date(orden.createdAt).toLocaleString(
                "es-MX",
                {
                  day: "2-digit",
                  month: "2-digit",
                  year: "2-digit",
                  hour: "2-digit",
                  minute: "2-digit",
                },
              )}
            </span>
          </div>
          <DropdownParent id={`card_dd_${orden._id}`}>
            <div
              ref={(element) => {
                ref.current =
                  element?.querySelector("button") ?? null;
              }}
            >
              <Button
                iconButton
                variant="tertiary"
                onClick={() =>
                  setDropdownVisible((prev) => !prev)
                }
              >
                <EllipsisVertical size={18} />
              </Button>
            </div>
            <Dropdown
              anchorRef={ref}
              visible={dropdownVisible}
              align="right"
              width={isSm ? 200 : 250}
              layoutId={`card_dd_${orden._id}`}
            >
              <button
                className="text-left p-1 rounded hover:bg-background-800 transition duration-300 ease-out shrink-0"
                onClick={async () => {
                  setDropdownVisible(false);
                  await navigate(
                    `/mecanico/ordenes/${orden._id}`,
                    {
                      state: { from: pathname },
                    },
                  );
                }}
              >
                Ver órden
              </button>
              {orden.estado === "pendiente" && (
                <button
                  className="text-left p-1 rounded hover:bg-background-800 transition duration-300 ease-out shrink-0"
                  onClick={async () => {
                    await mutation.mutateAsync({
                      id: orden._id,
                      newEstado: OrdenEstado.DIAGNOSTICO,
                    });
                    setDropdownVisible(false);
                  }}
                >
                  {mutation.status === "pending" ? (
                    <LoaderCircle
                      size={16}
                      className="inline mr-2 animate-spin"
                    />
                  ) : (
                    "Atender órden"
                  )}
                </button>
              )}
              {orden.estado === "en_diagnostico" && (
                <button
                  className="text-left p-1 rounded hover:bg-background-800 transition duration-300 ease-out shrink-0"
                  onClick={() => {
                    setDropdownVisible(false);
                    modal.openModal(orden._id);
                  }}
                >
                  Levantar diagnóstico
                </button>
              )}
            </Dropdown>
          </DropdownParent>
        </div>
        <div className="h-1 w-full border-b border-surface-700" />
        <div
          className={`flex flex-col justify-center items-start w-full`}
        >
          <span className="text-surface-500 text-xs text-left font-light shrink-0">
            Cliente
          </span>
          <span className="text-left text-sm font-normal grow">
            {orden.cliente.nombreCompleto}
          </span>
        </div>
        <div
          className={`flex flex-col justify-center items-start w-full`}
        >
          <span className="text-surface-500 text-xs text-left font-light shrink-0">
            Vehículo
          </span>
          <span className="text-left text-sm font-normal grow">
            {vehiculoText}
          </span>
        </div>
        <div className="flex flex-col items-start w-full">
          <span className="text-surface-500 text-xs font-light">
            Motivo del servicio
          </span>
          <span className="text-left text-sm font-normal line-clamp-2">
            {orden.razonServicio}
          </span>
        </div>
        <div className="h-1 w-full border-b border-surface-700" />
        <div className="flex items-center justify-between w-full">
          <OrdenEstadoSpan estado={orden.estado} />
          <span className="flex gap-1 w-fit shrink-0 items-center justify-center font-light text-surface-400">
            <CarFront size={16} />
            {vehiculo?.placas ?? "Sin placas"}
          </span>
        </div>
        <DiagnosticoModal
          open={modal.isOpen}
          close={modal.closeModal}
          id={orden._id}
        />
      </div>
    </div>
  );
};

export default MecanicoCardView;
