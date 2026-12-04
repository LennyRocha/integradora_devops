import { useDroppable } from "@dnd-kit/react";
import React from "react";
import type { TableroSection } from "../types/TableroSection";

type Props = {
  variant: TableroSection;
  count: number;
  children?: React.ReactNode;
};

const TableroCol = ({
  variant,
  count,
  children,
}: Readonly<Props>) => {
  const { ref, isDropTarget } = useDroppable({
    id: variant,
  });
  const variantConfig = {
    recibidas: {
      title: "Recibidas",
      color: "bg-orange-500",
      ariaLabelledBy: "tkb-recieved-title",
    },
    pendientes: {
      title: "Asignadas",
      color: "bg-yellow-500",
      ariaLabelledBy: "tkb-pending-title",
    },
    revision: {
      title: "En revisión",
      color: "bg-blue-500",
      ariaLabelledBy: "tkb-reviewing-title",
    },
    listas: {
      title: "Listas",
      color: "bg-green-500",
      ariaLabelledBy: "tkb-ready-title",
    },
  };
  return (
    <div
      className="tkb-column flex w-[75%] shrink-0 snap-start flex-col rounded bg-background-900 p-3 border border-surface-700 xs:w-[80%] sm:w-[60%] lg:w-auto"
      data-tkb-column={variantConfig[variant].title}
      aria-labelledby={
        variantConfig[variant].ariaLabelledBy
      }
    >
      <div className="flex items-center justify-between px-2 pb-3 pt-1">
        <h6
          id="tkb-recieved-title"
          className="flex items-center gap-2 text-sm font-semibold text-slate-200"
        >
          <span
            className={`h-2.5 w-2.5 rounded-full ${variantConfig[variant].color}`}
            aria-hidden="true"
          />
          {variantConfig[variant].title}
        </h6>
        <span className="rounded-full bg-background-950 px-2.5 py-0.5 text-xs font-semibold">
          <span data-tkb-count>{count}</span>
          <span className="sr-only"> orenes</span>
        </span>
      </div>
      <ul
        ref={ref}
        className={` ${isDropTarget ? "tkb-list active" : "tkb-list"} flex min-h-32 flex-1 flex-col gap-3 rounded-xl p-1 transition-colors motion-reduce:transition-none`}
        data-tkb-list
      >
        {children}
      </ul>
    </div>
  );
};

export default TableroCol;
