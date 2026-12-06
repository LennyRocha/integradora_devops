import React from "react";
import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { AutoSkeleton } from "auto-skeleton-react";
import DataTable from "react-data-table-component";
import apiProtected from "../api/ApiProtected";
import type { FallaRed } from "../errors/FallaRed";
import { clienteColumns } from "../features/clientes/table/clienteColumns";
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
import type { ClienteType } from "../features/clientes/types/Cliente";
import StatusClienteDialog from "../features/clientes/components/StatusClienteDialog";
import NewClienteModal from "../features/clientes/components/NewClientModal";
import ModifyClienteModal from "../features/clientes/components/ModifiyClientModal";
import { AnimatePresence } from "framer-motion";
import type { ClienteVehiculoType } from "../features/ordenes/types/ClienteVehiculo";
import VehiculosClientModal from "../features/clientes/components/VehiculosClientModal";
import type { PageProps } from "../types/PageProps";
import ModifyClienteVehiculoModal from "../features/clientes/components/ModifiyClientVehicleModal";

export default function ClientesPage({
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
  //Query para obtener los clientes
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
      "clientes",
      debouncedQuery,
      page,
      limit,
      activeOnly,
    ],
    queryFn: () =>
      apiProtected.get("/clientes", {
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
  //Estados para agregar un nuevo cliente
  const [addModalOpen, setAddModalOpen] =
    React.useState(false);
  const closeAddModal = React.useCallback(() => {
    setAddModalOpen(false);
  }, []);
  //Estados para edicion de un cliente
  const [clientId, setClientId] = React.useState<
    string | undefined
  >(undefined);
  const closeUpdateModal = React.useCallback(() => {
    if (clientId) {
      client.removeQueries({
        queryKey: ["cliente", clientId],
        exact: true,
      });
    }

    setClientId(undefined);
  }, [client, clientId]);
  const clienteQuery = useQuery({
    queryKey: ["cliente", clientId],
    queryFn: () =>
      apiProtected
        .get(`/clientes/${clientId}`)
        .then((response) => response.data.data),
    enabled: !!clientId,
  });
  //Estados para cambiar el estado de un cliente
  const [statusId, setStatusId] = React.useState<
    string | undefined
  >(undefined);
  const [statusActive, setStatusActive] =
    React.useState<boolean>(true);
  const closeStatusModal = React.useCallback(() => {
    setStatusId(undefined);
  }, []);
  //Estados para modificar un vehiculo de un cliente
  const [clienteIdForVehicle, setClienteIdForVehicle] =
    React.useState<string | undefined>(undefined);
  const [vehicle, setVehicle] = React.useState<
    ClienteVehiculoType | undefined
  >(undefined);
  //Estados para consultar los vehiculos de un cliente
  const [vehiculosCliente, setVehiculosCliente] =
    React.useState<ClienteVehiculoType[] | null>(null);
  const [vehiculosModalOpen, setVehiculosModalOpen] =
    React.useState(false);
  const openVehiculosModal = React.useCallback(
    (
      vehiculos: ClienteVehiculoType[],
      clienteId: string,
    ) => {
      setVehiculosCliente(vehiculos);
      setVehiculosModalOpen(true);
      setClienteIdForVehicle(clienteId);
    },
    [],
  );
  const closeVehiculosModal = React.useCallback(() => {
    setVehiculosModalOpen(false);
    setVehiculosCliente(null);
    setClienteIdForVehicle(undefined);
  }, []);
  const setVehicleCallback = React.useCallback(
    (vehiculo: ClienteVehiculoType) => {
      setVehicle(vehiculo);
      setVehiculosModalOpen(false);
    },
    [],
  );
  React.useEffect(() => {
    return () => {
      setClientId(undefined);
      setAddModalOpen(false);
      setStatusId(undefined);
      setVehicle(undefined);
      setClienteIdForVehicle(undefined);
      setVehiculosCliente(null);
      setVehiculosModalOpen(false);
    };
  }, []);
  //Renderizado de la pagina de clientes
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
        aria-label="Panel de clientes"
      >
        <SectionHeader
          title="Gestión de clientes"
          subtitle="Administra los clientes recurrentes del taller"
          breads={[
            {
              label: "Taller",
              href: "/",
              readonly: true,
            },
            bread,
            {
              label: "Clientes",
              href: "/admin/clientes",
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
          <DataTable<ClienteType>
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
                switchText="Solo clientes activos"
                inputPlaceholder="Buscar cliente por nombre"
              />
            }
            subHeaderWrap
            noDataComponent={
              <TableEmptyComponent
                title="¡No se encontraron usuarios!"
                subtitle="Intenta cambiar los filtros de búsqueda o agregar un nuevo usuario."
              />
            }
            paginationComponent={TablePagination}
            columns={[
              ...clienteColumns(openVehiculosModal),
              {
                name: "Acciones",
                cell: (row) => (
                  <TableActionsRow
                    active={row.status}
                    onEdit={() => setClientId(row._id)}
                    onToggleActive={() => {
                      setStatusId(row._id);
                      setStatusActive(row.status);
                    }}
                    isLoadingEdit={
                      clienteQuery.isFetching &&
                      clientId === row._id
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
      <NewClienteModal
        open={addModalOpen}
        close={closeAddModal}
      />
      <AnimatePresence>
        {clientId && clienteQuery.data && (
          <ModifyClienteModal
            cliente={clienteQuery.data}
            open={true}
            close={closeUpdateModal}
          />
        )}
      </AnimatePresence>
      <StatusClienteDialog
        open={!!statusId}
        close={closeStatusModal}
        id={statusId ?? ""}
        active={statusActive}
      />
      <VehiculosClientModal
        open={vehiculosModalOpen}
        close={closeVehiculosModal}
        vehiculosCliente={vehiculosCliente}
        setVehicle={setVehicleCallback}
      />
      <AnimatePresence>
        {vehicle && clienteIdForVehicle && (
          <ModifyClienteVehiculoModal
            vehic={vehicle}
            open={true}
            close={() => {
              setVehicle(undefined);
              setClienteIdForVehicle(undefined);
            }}
            clienteId={clienteIdForVehicle ?? null}
          />
        )}
      </AnimatePresence>
    </AutoSkeleton>
  );
}
