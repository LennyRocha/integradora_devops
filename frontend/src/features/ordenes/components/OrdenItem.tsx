import type { OrdenCard } from "../../../types/OrdenCard";
import { useDraggable } from "@dnd-kit/react";

type Props = {
  orden: OrdenCard;
  canDrag: boolean;
};

const OrdenItem = ({
  orden,
  canDrag = true,
}: Readonly<Props>) => {
  const { ref } = useDraggable({
    id: orden.orden._id,
    disabled: !canDrag,
    data: orden,
  });
  return (
    <li
      ref={ref}
      className="w-full p-2 border rounded border-surface-700"
    >
      {orden.orden.numOrden}
    </li>
  );
};

export default OrdenItem;
