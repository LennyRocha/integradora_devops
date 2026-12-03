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

type Props = {
  orden: OrdenCard;
  canDrag: boolean;
  nextEstado: TableroSection | null;
  prevEstado: TableroSection | null;
};

export const OrdenItem = ({
  orden,
  canDrag = true,
  nextEstado,
  prevEstado,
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
      />
    </li>
  );
};

export const OrderCardView = ({
  orden,
  nextEstado,
  prevEstado,
}: Readonly<Props>) => {
  const showAlert = React.useMemo(() => {
    if (orden.tag !== "listas")
      return orden.orden.mecanicosAsignados.length === 0;
    if (orden.tag === "listas")
      return (
        orden.orden.diagnostico === null ||
        orden.orden.diagnostico === undefined
      );
  }, [
    orden.orden.diagnostico,
    orden.orden.mecanicosAsignados.length,
    orden.tag,
  ]);

  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user } = useAuth();
  const path =
    user?.rol === "administrador"
      ? "/admin/ordenes"
      : "/ordenes";

  const vehiculos = orden.orden.cliente.vehiculos;
  const vehiculo = vehiculos.find(
    (v) => v._id === orden.orden.vehiculo,
  );
  const vehiculoText = vehiculo
    ? `${vehiculo.vehiculo.marca} ${vehiculo.vehiculo.modelo} ${vehiculo.vehiculo.ano}`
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
    <div className="w-full p-2 border rounded-md border-surface-700 bg-background-900 flex flex-col items-center justify-center gap-1">
      <div className="flex gap-2 items-center justify-between w-full">
        <span className="text-md font-semibold text-foreground-500">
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
            align="right"
            width={200}
            layoutId={`card_dd_${orden.orden._id}`}
          >
            <button
              className="text-left p-1 rounded hover:bg-background-800 transition duration-300 ease-out shrink-0"
              onClick={() => {}}
            >
              Agregar fotos
            </button>
            <button
              className="text-left p-1 rounded hover:bg-background-800 transition duration-300 ease-out shrink-0"
              onClick={() => {}}
            >
              Agregar notas
            </button>
            <button
              className="text-left p-1 rounded hover:bg-background-800 transition duration-300 ease-out shrink-0"
              onClick={() => {}}
            >
              Asignar mecánicos
            </button>
            {(orden.tag === "pendientes" ||
              orden.tag === "recibidas") && (
              <button
                className="text-left p-1 rounded hover:bg-background-800 transition duration-300 ease-out shrink-0"
                onClick={() => {}}
              >
                Cancelar órden
              </button>
            )}
            {nextEstado === "listas" &&
              user?.rol === "administrador" && (
                <button
                  className="text-left p-1 rounded hover:bg-background-800 transition duration-300 ease-out shrink-0"
                  onClick={() => {}}
                >
                  Levantar diagnóstico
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
      {showAlert && (
        <small className="text-left w-full text-red-500 font-light">
          {orden.tag === "revision"
            ? "¡Diagnóstico pendiente!"
            : "¡Sin mecánicos asignados!"}
        </small>
      )}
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
    </div>
  );
};
