import React from "react";
import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import usePaginationSearch from "../hooks/usePaginationSearch";
import apiProtected from "../api/ApiProtected";
import StateView from "../ui/StateView";
import type { FallaRed } from "../errors/FallaRed";
import DataTable from "react-data-table-component";
import type { UsuarioType } from "../features/users/types/Usuario";
import { tableStyles } from "../utils/tableStyles";
import { usuarioColumns } from "../features/users/table/usuarioColumns";
import useDebounce from "../hooks/useDebounce";
import rowsPerPageList from "../utils/rowPerPagesList";
import TableHeader from "../ui/TableHeader";
import TableAnimatedWrapper from "../ui/TableAnimatedWrapper";
import SectionHeader from "../ui/SectionHeader";
import TableActionsRow from "../ui/TableActionsRow";
import "../css/table.css";
import TablePagination from "../ui/TablePagination";
import { AutoSkeleton } from "auto-skeleton-react";
import TableEmptyComponent from "../ui/TableEmptyComponent";
import { useAuth } from "../context/AuthProvider";
import StatusUsuarioDialog from "../features/users/components/StatusUsuarioDialog";
import ModifyUsuarioModal from "../features/users/components/ModifiyUserModal";
import { AnimatePresence } from "framer-motion";
import NewUsuarioModal from "../features/users/components/NewUserModal";
import GeneratedPasswordDialog from "../features/users/components/GeneratedPasswordDialog";

export default function UsuariosPage() {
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
  //Query para obtener los usuarios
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
      "usuarios",
      debouncedQuery,
      page,
      limit,
      activeOnly,
    ],
    queryFn: () =>
      apiProtected.get("/usuarios", {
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
  const { user } = useAuth();
  //Estados para agregar un nuevo usuario
  const [addModalOpen, setAddModalOpen] =
    React.useState(false);
  const closeAddModal = React.useCallback(() => {
    setAddModalOpen(false);
  }, []);
  const [password, setPassword] =
    React.useState<string>("");
  //Estados para edicion de un usuario
  const [userId, setUserId] = React.useState<
    string | undefined
  >(undefined);
  const closeUpdateModal = React.useCallback(() => {
    if (userId) {
      client.removeQueries({
        queryKey: ["usuario", userId],
        exact: true,
      });
    }

    setUserId(undefined);
  }, [client, userId]);
  const usuarioQuery = useQuery({
    queryKey: ["usuario", userId],
    queryFn: () =>
      apiProtected
        .get(`/usuarios/${userId}`)
        .then((response) => response.data.data),
    enabled: !!userId,
  });
  //Estados para cambiar el estado de un usuario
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
      setUserId(undefined);
      setAddModalOpen(false);
      setStatusId(undefined);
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
        aria-label="Panel de usuarios"
      >
        <SectionHeader
          title="Gestión de usuarios"
          subtitle="Administra los usuarios empleados del sistema"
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
              label: "Usuarios",
              href: "/admin/usuarios",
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
          <DataTable<UsuarioType>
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
                switchText="Solo usuarios activos"
                inputPlaceholder="Buscar usuario por nombre"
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
              ...usuarioColumns,
              {
                name: "Acciones",
                cell: (row) =>
                  user?.id !== row._id ? (
                    <TableActionsRow
                      active={row.status}
                      onEdit={() => setUserId(row._id)}
                      onToggleActive={() => {
                        setStatusId(row._id);
                        setStatusActive(row.status);
                      }}
                      isLoadingEdit={
                        usuarioQuery.isFetching &&
                        userId === row._id
                      }
                      isLoadingToggle={false}
                    />
                  ) : (
                    <span className="text-surface-200 text-sm">
                      -
                    </span>
                  ),
                grow: 0,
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
      <GeneratedPasswordDialog
        open={!!password}
        close={() => setPassword("")}
        password={password}
      />
      <NewUsuarioModal
        open={addModalOpen}
        close={closeAddModal}
        onCreated={(contra) => setPassword(contra)}
      />
      <AnimatePresence>
        {userId && usuarioQuery.data && (
          <ModifyUsuarioModal
            usuario={usuarioQuery.data}
            open={true}
            close={closeUpdateModal}
          />
        )}
      </AnimatePresence>
      <StatusUsuarioDialog
        open={!!statusId}
        close={closeStatusModal}
        id={statusId ?? ""}
        active={statusActive}
      />
    </AutoSkeleton>
  );
}
