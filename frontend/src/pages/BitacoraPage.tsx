import { useQuery } from "@tanstack/react-query";
import DataTable from "react-data-table-component";
import apiProtected from "../api/ApiProtected";
import type { FallaRed } from "../errors/FallaRed";
import { bitacoraColumns } from "../features/bitacora/table/bitacoraColumns";
import usePaginationSearch from "../hooks/usePaginationSearch";
import SectionHeader from "../ui/SectionHeader";
import StateView from "../ui/StateView";
import TableAnimatedWrapper from "../ui/TableAnimatedWrapper";
import TableEmptyComponent from "../ui/TableEmptyComponent";
import TablePagination from "../ui/TablePagination";
import rowsPerPageList from "../utils/rowPerPagesList";
import { tableStyles } from "../utils/tableStyles";
import type { BitacoraType } from "../features/bitacora/types/Bitacora";
import { AutoSkeleton } from "auto-skeleton-react";

export default function BitacoraPage() {
  const {
    page,
    limit,
    handlePageChange,
    handleLimitChange,
  } = usePaginationSearch();
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["bitacora", page, limit],
    queryFn: () =>
      apiProtected.get("/bitacora", {
        params: {
          page,
          limit,
        },
      }),
    placeholderData: (previousData) => previousData,
  });
  if (isError)
    return (
      <StateView
        error={error as FallaRed}
        retryFunction={refetch}
      />
    );
  return (
    <AutoSkeleton
      loading={isLoading && !data}
      config={{
        baseColor: "#3b414a",
        borderRadius: 4,
        minTextHeight: 12,
        maxDepth: 10,
      }}
    >
      <article
        className="flex flex-col gap-4 p-4"
        aria-label="Panel de bitácora"
      >
        <SectionHeader
          showButtons={false}
          title="Bitácora"
          subtitle="Consulta la bitácora de actividades del taller"
          breads={[
            {
              label: "Taller",
              href: "/",
              readonly: true,
            },
            {
              label: "Administrador",
              href: "/admin",
            },
            {
              label: "Bitácora",
              href: "/admin/bitacora",
            },
          ]}
          mainButtonProps={{
            onClick() {},
            text: "",
          }}
        />
        <TableAnimatedWrapper
          isLoading={isFetching && data?.data}
        >
          <DataTable<BitacoraType>
            className="users-table"
            data={data?.data.data.items ?? []}
            noDataComponent={
              <TableEmptyComponent
                title="¡No se encontraron usuarios!"
                subtitle="Intenta cambiar los filtros de búsqueda o agregar un nuevo usuario."
              />
            }
            paginationComponent={TablePagination}
            columns={bitacoraColumns}
            highlightOnHover
            responsive
            pagination
            paginationRowsPerPageOptions={rowsPerPageList}
            onChangePage={(e) => handlePageChange(e)}
            onChangeRowsPerPage={(e) =>
              handleLimitChange(e)
            }
            paginationServer
            paginationTotalRows={
              data?.data.data.pagination.total ?? 0
            }
            paginationPerPage={limit}
            customStyles={tableStyles}
            paginationComponentOptions={{
              rowsPerPageText: "Filas por página:",
              rangeSeparatorText: "de",
              noRowsPerPage: false,
              selectAllRowsItem: false,
            }}
          />
        </TableAnimatedWrapper>
      </article>
    </AutoSkeleton>
  );
}
