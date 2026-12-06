import React from "react";
import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { AutoSkeleton } from "auto-skeleton-react";
import DataTable from "react-data-table-component";
import apiProtected from "../api/ApiProtected";
import { vehiculoColumns } from "../features/vehiculos/table/vehiculoColumns";
import type { VehiculoType } from "../features/vehiculos/types/Vehiculo";
import useDebounce from "../hooks/useDebounce";
import usePaginationSearch from "../hooks/usePaginationSearch";
import SectionHeader from "../ui/SectionHeader";
import TableActionsRow from "../ui/TableActionsRow";
import TableAnimatedWrapper from "../ui/TableAnimatedWrapper";
import TableEmptyComponent from "../ui/TableEmptyComponent";
import TableHeader from "../ui/TableHeader";
import TablePagination from "../ui/TablePagination";
import rowsPerPageList from "../utils/rowPerPagesList";
import { tableStyles } from "../utils/tableStyles";
import type { FallaRed } from "../errors/FallaRed";
import StateView from "../ui/StateView";
import StatusVehiculoDialog from "../features/vehiculos/components/StatusVehiculoDialog";
import NewVehiculoModal from "../features/vehiculos/components/NewVehiculoModal";
import { AnimatePresence } from "framer-motion";
import NewTipoVehiculoModal from "../features/vehiculos/components/NewTipoVehiculoModal";
import ModifyVehiculoModal from "../features/vehiculos/components/ModifiyVehiculoModal";
import type { PageProps } from "../types/PageProps";

export default function VehiculosPage({
  bread,
}: Readonly<PageProps>) {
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
  //Query para obtener los vehículos
  const debouncedQuery = useDebounce(query, 400);
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: [
      "vehiculos",
      debouncedQuery,
      page,
      limit,
      activeOnly,
    ],
    queryFn: () =>
      apiProtected.get("/vehiculos", {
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
  //Estados para agregar un nuevo vehículo
  const [addModalOpen, setAddModalOpen] =
    React.useState(false);
  const closeAddModal = React.useCallback(() => {
    setAddModalOpen(false);
  }, []);
  //Estados para agregar un nuevo tipo de vehículo
  const [tipoModalOpen, setTipoModalOpen] =
    React.useState(false);
  const closeTipoModal = React.useCallback(() => {
    setTipoModalOpen(false);
  }, []);
  //Estados para edicion de un vehículo
  const [vehicleId, setVehicleId] = React.useState<
    string | undefined
  >(undefined);
  const closeUpdateModal = React.useCallback(() => {
    if (vehicleId) {
      client.removeQueries({
        queryKey: ["vehiculo", vehicleId],
        exact: true,
      });
    }

    setVehicleId(undefined);
  }, [client, vehicleId]);
  const vehiculoQuery = useQuery({
    queryKey: ["vehiculo", vehicleId],
    queryFn: () =>
      apiProtected
        .get(`/vehiculos/${vehicleId}`)
        .then((response) => response.data.data),
    enabled: !!vehicleId,
  });
  //Estados para cambiar el estado de un vehículo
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
      setVehicleId(undefined);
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
        aria-label="Panel de catálogo de vehículos"
      >
        <SectionHeader
          title="Marcas y modelos"
          subtitle="Administra las marcas, modelos y años de los vehículos que pueden registrarse en el taller."
          breads={[
            {
              label: "Taller",
              href: "/",
              readonly: true,
            },
            bread,
            {
              label: "Vehículos",
              href: "/admin/vehiculos",
            },
          ]}
          mainButtonProps={{
            text: "Nuevo",
            icon: "plus",
            onClick() {
              setAddModalOpen(true);
            },
          }}
          secondButtonProps={{
            text: "Categoría",
            icon: "plus",
            onClick() {
              setTipoModalOpen(true);
            },
          }}
        />
        <TableAnimatedWrapper
          isLoading={isFetching && data?.data}
        >
          <DataTable<VehiculoType>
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
                switchText="Solo vehículos activos"
                inputPlaceholder="Buscar vehículo por modelo"
              />
            }
            subHeaderWrap
            noDataComponent={
              <TableEmptyComponent
                title="¡No se encontraron vehículos!"
                subtitle="Intenta cambiar los filtros de búsqueda o agregar un nuevo vehículo."
              />
            }
            paginationComponent={TablePagination}
            columns={[
              ...vehiculoColumns,
              {
                name: "Acciones",
                cell: (row) => (
                  <TableActionsRow
                    active={row.status}
                    onEdit={() => setVehicleId(row._id)}
                    onToggleActive={() => {
                      setStatusId(row._id);
                      setStatusActive(row.status);
                    }}
                    isLoadingEdit={
                      vehiculoQuery.isFetching &&
                      vehicleId === row._id
                    }
                    isLoadingToggle={false}
                  />
                ),
                compact: true,
                grow: 0,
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
      <NewVehiculoModal
        open={addModalOpen}
        close={closeAddModal}
      />
      <NewTipoVehiculoModal
        open={tipoModalOpen}
        close={closeTipoModal}
      />
      <AnimatePresence>
        {vehicleId && vehiculoQuery.data && (
          <ModifyVehiculoModal
            vehiculo={vehiculoQuery.data}
            open={true}
            close={closeUpdateModal}
          />
        )}
      </AnimatePresence>
      <StatusVehiculoDialog
        open={!!statusId}
        close={closeStatusModal}
        id={statusId ?? ""}
        active={statusActive}
      />
    </AutoSkeleton>
  );
}
