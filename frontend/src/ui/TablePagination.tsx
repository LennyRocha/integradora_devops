import {
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
} from "lucide-react";
import type { PaginationComponentProps } from "react-data-table-component";
import { CustomSelect } from "./Inputs";

export default function TablePagination({
  currentPage,
  rowCount,
  rowsPerPage,
  onChangePage,
  onChangeRowsPerPage,
}: Readonly<PaginationComponentProps>) {
  const totalPages = Math.max(
    1,
    Math.ceil(rowCount / rowsPerPage),
  );

  const firstRow =
    rowCount === 0
      ? 0
      : (currentPage - 1) * rowsPerPage + 1;
  const lastRow = Math.min(
    currentPage * rowsPerPage,
    rowCount,
  );

  const handleRowsPerPageChange = (value: string) => {
    onChangeRowsPerPage(Number(value), currentPage);
  };

  const buttonClass =
    "p-2 rounded-md text-surface-500 hover:bg-background-700 hover:text-surface-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors";

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 py-3 w-full">
      {/* Selector de registros */}
      <div className="flex items-center gap-2 text-sm text-surface-500">
        <span>Filas por página:</span>

        <div className="w-20">
          <CustomSelect
            placeholder={String(rowsPerPage)}
            options={[
              { label: "10", value: "10" },
              { label: "25", value: "25" },
              { label: "50", value: "50" },
              { label: "100", value: "100" },
            ]}
            value={String(rowsPerPage)}
            onChange={(e) =>
              handleRowsPerPageChange(e.toString())
            }
          />
        </div>
      </div>

      {/* Información y navegación */}
      <div className="flex items-center gap-3 text-sm text-surface-500">
        <span className="tabular-nums whitespace-nowrap">
          {firstRow}-{lastRow} de {rowCount}
        </span>

        <div className="flex items-center gap-1">
          <button
            className={buttonClass}
            disabled={currentPage <= 1}
            onClick={() => onChangePage(1, rowCount)}
            aria-label="Primera página"
          >
            <ChevronsLeft size={18} />
          </button>

          <button
            className={buttonClass}
            disabled={currentPage <= 1}
            onClick={() =>
              onChangePage(currentPage - 1, rowCount)
            }
            aria-label="Página anterior"
          >
            <ChevronLeft size={18} />
          </button>

          <button
            className={buttonClass}
            disabled={currentPage >= totalPages}
            onClick={() =>
              onChangePage(currentPage + 1, rowCount)
            }
            aria-label="Página siguiente"
          >
            <ChevronRight size={18} />
          </button>

          <button
            className={buttonClass}
            disabled={currentPage >= totalPages}
            onClick={() =>
              onChangePage(totalPages, rowCount)
            }
            aria-label="Última página"
          >
            <ChevronsRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
