import type { OrdenCard } from "../../../types/OrdenCard";
import { useDraggable } from "@dnd-kit/react";
import type { TableroSection } from "../types/TableroSection";
import OrdenEstadoSpan from "../ui/OrdenEstadoSpan";
import Button from "../../../ui/Button";
import { EllipsisVertical } from "lucide-react";
import { useAuth } from "../../../context/AuthProvider";
import { useLocation, useNavigate } from "react-router-dom";
import React from "react";
import {
  Dropdown,
  DropdownParent,
} from "../../../ui/Dropdown";
import useModal from "../../../hooks/useModal";
import OrdenMecanicosModal from "./OrdenMecanicosModal";
import OrdenCancelarModal from "./OrdenCancelarModal";
import OrdenConfirmarModal from "./OrdenConfirmarModal";
import OrdenNotasModal from "./OrdenNotasModal";
import OrdenFotosModal from "./OrdenFotosModal";
import DiagnosticoModal from "./DiagnosticoModal";
import OrdenComplementosModal from "./OrdenComplementosModal";
import useWatchResize from "../../../hooks/useWatchResize";

type Props = {
  orden: OrdenCard;
  canDrag: boolean;
  nextEstado: TableroSection | null;
  prevEstado: TableroSection | null;
  isPlaceholder?: boolean;
};

export const OrdenItem = ({
  orden,
  canDrag = true,
  nextEstado,
  prevEstado,
  isPlaceholder = false,
}: Readonly<Props>) => {
  const { ref } = useDraggable({
    id: orden.orden._id,
    disabled: !canDrag,
    data: orden,
  });
  return (
    <li ref={ref} className="list-none">
      <OrderCardView
        orden={orden}
        canDrag={canDrag}
        nextEstado={nextEstado}
        prevEstado={prevEstado}
        isPlaceholder={isPlaceholder}
      />
    </li>
  );
};

export const OrderCardView = ({
  orden,
  isPlaceholder = false,
}: Readonly<Props>) => {
  const isSm = useWatchResize({
    pixeles: 640,
    metrica: "max",
  });

  const fotosModal = useModal();
  const mecanicosModal = useModal();
  const notasModal = useModal();
  const cancelarModal = useModal();
  const entregarModal = useModal();
  const diagnosticoModal = useModal();
  const complementosModal = useModal();

  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user } = useAuth();
  const path =
    user?.rol === "administrador"
      ? "/admin/ordenes"
      : "/recepcion/ordenes";

  const vehiculos = orden.orden.cliente.vehiculos;
  const vehiculo = vehiculos.find(
    (v) => v._id === orden.orden.vehiculo,
  );
  const vehiculoText = vehiculo
    ? `${vehiculo.vehiculo.marca} ${vehiculo.vehiculo.modelo} ${vehiculo.vehiculo.ano} (${vehiculo.placas})`
    : "No disponible";

  const [dropdownVisible, setDropdownVisible] =
    React.useState(false);

  React.useEffect(() => {
    const handleClickDropdownOutside = (
      event: MouseEvent,
    ) => {
      const dd = document.getElementById(
        `card_dd_${orden.orden._id}`,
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
  }, [orden.orden._id]);

  const ref = React.useRef<HTMLButtonElement>(null);

  return (
    <div
      className={`w-full p-2 border rounded-md border-surface-700 bg-background-900 flex flex-col items-center justify-center gap-1 ${isPlaceholder ? "border-primary-600 cursor-grabbing" : "cursor-grab hover:border-primary-600 transition duration-300 ease-out group"}`}
    >
      <div className="flex gap-2 items-center justify-between w-full">
        <span
          className={
            isPlaceholder
              ? " text-primary-600 text-md font-semibold text-foreground-500 transition duration-300 ease-out"
              : "text-md font-semibold text-foreground-500 transition duration-300 ease-out group-hover:text-primary-600"
          }
        >
          Órden #{orden.orden.numOrden}
        </span>
        <DropdownParent id={`card_dd_${orden.orden._id}`}>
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
            align={isSm ? "center" : "right"}
            width={isSm ? 200 : 250}
            layoutId={`card_dd_${orden.orden._id}`}
          >
            <button
              className="text-left p-1 rounded hover:bg-background-800 transition duration-300 ease-out shrink-0"
              onClick={() => {
                setDropdownVisible(false);
                fotosModal.openModal(orden.orden._id);
              }}
            >
              Agregar fotos
            </button>
            <button
              className="text-left p-1 rounded hover:bg-background-800 transition duration-300 ease-out shrink-0"
              onClick={() => {
                setDropdownVisible(false);
                notasModal.openModal(orden.orden._id);
              }}
            >
              Agregar notas
            </button>
            {(orden.tag === "recibidas" ||
              orden.tag === "pendientes") && (
              <button
                className="text-left p-1 rounded hover:bg-background-800 transition duration-300 ease-out shrink-0"
                onClick={() => {
                  setDropdownVisible(false);
                  mecanicosModal.openModal(orden.orden._id);
                }}
              >
                Agregar mecánicos
              </button>
            )}
            {orden.orden?.estado === "en_diagnostico" &&
              user?.rol === "administrador" && (
                <button
                  className="text-left p-1 rounded hover:bg-background-800 transition duration-300 ease-out shrink-0"
                  onClick={() => {
                    setDropdownVisible(false);
                    diagnosticoModal.openModal(
                      orden.orden._id,
                    );
                  }}
                >
                  Levantar diagnóstico
                </button>
              )}
            {orden.orden?.estado ===
              "esperando_refacciones" && (
              <button
                className="text-left p-1 rounded hover:bg-background-800 transition duration-300 ease-out shrink-0"
                onClick={() => {
                  setDropdownVisible(false);
                  complementosModal.openModal(
                    orden.orden._id,
                  );
                }}
              >
                Agregar complementos
              </button>
            )}
            {(orden.tag === "pendientes" ||
              orden.tag === "recibidas") && (
              <button
                className="text-left p-1 rounded hover:bg-background-800 transition duration-300 ease-out shrink-0"
                onClick={() => {
                  setDropdownVisible(false);
                  cancelarModal.openModal(orden.orden._id);
                }}
              >
                Cancelar órden
              </button>
            )}
            {orden.tag === "listas" && (
              <button
                className="text-left p-1 rounded hover:bg-background-800 transition duration-300 ease-out shrink-0"
                onClick={() => {
                  setDropdownVisible(false);
                  entregarModal.openModal(orden.orden._id);
                }}
              >
                Finalizar órden
              </button>
            )}
          </Dropdown>
        </DropdownParent>
      </div>
      <small className="text-left w-full text-surface-400 font-light">
        {orden.orden.cliente.nombreCompleto}
      </small>
      <small className="text-left w-full text-surface-400 font-light">
        {vehiculoText}
      </small>
      <div className="flex gap-2 items-center justify-between w-full">
        <OrdenEstadoSpan estado={orden.orden.estado} />
        <Button
          size="small"
          onClick={() =>
            navigate(`${path}/${orden.orden._id}`, {
              state: { from: pathname },
            })
          }
        >
          Ver
        </Button>
      </div>
      <DiagnosticoModal
        open={diagnosticoModal.isOpen}
        close={diagnosticoModal.closeModal}
        id={orden.orden._id}
      />
      <OrdenCancelarModal
        open={cancelarModal.isOpen}
        close={cancelarModal.closeModal}
        id={orden.orden._id}
      />
      <OrdenConfirmarModal
        open={entregarModal.isOpen}
        close={entregarModal.closeModal}
        id={orden.orden._id}
      />
      <OrdenComplementosModal
        open={complementosModal.isOpen}
        close={complementosModal.closeModal}
        id={orden.orden._id}
        serviciosActuales={orden.orden.servicios}
        refaccionesActuales={orden.orden.refacciones}
      />
      <OrdenFotosModal
        open={fotosModal.isOpen}
        close={fotosModal.closeModal}
        id={orden.orden._id}
        list={orden.orden.fotosExpediente}
      />
      <OrdenNotasModal
        open={notasModal.isOpen}
        close={notasModal.closeModal}
        id={orden.orden._id}
        list={orden.orden.notas}
      />
      <OrdenMecanicosModal
        open={mecanicosModal.isOpen}
        close={mecanicosModal.closeModal}
        id={orden.orden._id}
        list={orden.orden.mecanicosAsignados.map(
          (m) => m._id,
        )}
      />
    </div>
  );
};
