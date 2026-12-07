import React from "react";
import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { AutoSkeleton } from "auto-skeleton-react";
import DataTable from "react-data-table-component";
import apiProtected from "../api/ApiProtected";
import type { FallaRed } from "../errors/FallaRed";
import { servicioColumns } from "../features/servicios/table/servicioColumns";
import useDebounce from "../hooks/useDebounce";
import usePaginationSearch from "../hooks/usePaginationSearch";
import SectionHeader from "../ui/SectionHeader";
import StateView from "../ui/StateView";
import TableActionsRow from "../ui/TableActionsRow";
import TableAnimatedWrapper from "../ui/TableAnimatedWrapper";
import TableEmptyComponent from "../ui/TableEmptyComponent";
import TableHeader from "../ui/TableHeader";
import TablePagination from "../ui/TablePagination";
import rowsPerPageList from "../utils/rowPerPagesList";
import { tableStyles } from "../utils/tableStyles";
import type { ServicioType } from "../features/servicios/types/Servicio";
import NewServicioModal from "../features/servicios/components/NewServicioModal";
import ModifyServicioModal from "../features/servicios/components/ModifiyServicioModal";
import { AnimatePresence } from "framer-motion";
import StatusServicioDialog from "../features/servicios/components/StatusServicioDialog";

export default function ServiciosPage() {
  //Paginación y búsqueda
  const {
    query,
    page,
    limit,
    activeOnly,
    handleQueryChange,
    handlePageChange,
    handleLimitChange,
    handleActiveOnlyChange,
  } = usePaginationSearch();
  const debouncedQuery = useDebounce(query, 400);
  //Query para obtener los servicios
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: [
      "servicios",
      debouncedQuery,
      page,
      limit,
      activeOnly,
    ],
    queryFn: () =>
      apiProtected.get("/servicios", {
        params: {
          query:
            debouncedQuery.trim() === ""
              ? undefined
              : debouncedQuery.trim(),
          page,
          limit,
          activeOnly,
        },
      }),
    placeholderData: (previousData) => previousData,
  });
  const client = useQueryClient();
  //Estados para agregar un nuevo servicio
  const [addModalOpen, setAddModalOpen] =
    React.useState(false);
  const closeAddModal = React.useCallback(() => {
    setAddModalOpen(false);
  }, []);
  //Estados para edicion de un servicio
  const [serviceId, setServiceId] = React.useState<
    string | undefined
  >(undefined);
  const closeUpdateModal = React.useCallback(() => {
    if (serviceId) {
      client.removeQueries({
        queryKey: ["servicio", serviceId],
        exact: true,
      });
    }

    setServiceId(undefined);
  }, [client, serviceId]);
  const servicioQuery = useQuery({
    queryKey: ["servicio", serviceId],
    queryFn: () =>
      apiProtected
        .get(`/servicios/${serviceId}`)
        .then((response) => response.data.data),
    enabled: !!serviceId,
  });
  //Estados para cambiar el estado de un servicio
  const [statusId, setStatusId] = React.useState<
    string | undefined
  >(undefined);
  const [statusActive, setStatusActive] =
    React.useState<boolean>(true);
  const closeStatusModal = React.useCallback(() => {
    setStatusId(undefined);
  }, []);
  React.useEffect(() => {
    return () => {
      setServiceId(undefined);
      setAddModalOpen(false);
      setStatusId(undefined);
    };
  }, []);
  //Renderizado de la pagina de servicios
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
        aria-label="Panel de servicios"
      >
        <SectionHeader
          title="Gestión de servicios"
          subtitle="Administra los servicios ofrecidos por el taller"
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
              label: "Servicios",
              href: "/admin/servicios",
            },
          ]}
          mainButtonProps={{
            text: "Nuevo",
            icon: "plus",
            onClick() {
              setAddModalOpen(true);
            },
          }}
        />
        <TableAnimatedWrapper
          isLoading={isFetching && data?.data}
        >
          <DataTable<ServicioType>
            className="users-table"
            data={data?.data.data.items ?? []}
            subHeader={
              <TableHeader
                query={query}
                handleQueryChange={handleQueryChange}
                activeOnly={activeOnly}
                handleActiveOnlyChange={
                  handleActiveOnlyChange
                }
                showSwitch={true}
                switchText="Solo servicios activos"
                inputPlaceholder="Buscar servicio por nombre"
              />
            }
            subHeaderWrap
            noDataComponent={
              <TableEmptyComponent
                title="¡No se encontraron servicios!"
                subtitle="Intenta cambiar los filtros de búsqueda o agregar un nuevo servicio."
              />
            }
            paginationComponent={TablePagination}
            columns={[
              ...servicioColumns,
              {
                name: "Acciones",
                cell: (row) => (
                  <TableActionsRow
                    active={row.status}
                    onEdit={() => setServiceId(row._id)}
                    onToggleActive={() => {
                      setStatusId(row._id);
                      setStatusActive(row.status);
                    }}
                    isLoadingEdit={
                      servicioQuery.isFetching &&
                      serviceId === row._id
                    }
                    isLoadingToggle={false}
                  />
                ),
                compact: true,
              },
            ]}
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
      <NewServicioModal
        open={addModalOpen}
        close={closeAddModal}
      />
      <AnimatePresence>
        {serviceId && servicioQuery.data && (
          <ModifyServicioModal
            servicio={servicioQuery.data}
            open={true}
            close={closeUpdateModal}
          />
        )}
      </AnimatePresence>
      <StatusServicioDialog
        open={!!statusId}
        close={closeStatusModal}
        id={statusId ?? ""}
        active={statusActive}
      />
    </AutoSkeleton>
  );
}
