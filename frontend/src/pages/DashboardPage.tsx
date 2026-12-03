/* eslint-disable react-hooks/set-state-in-effect */
import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import apiProtected from "../api/ApiProtected";
import { useAuth } from "../context/AuthProvider";
import useDebounce from "../hooks/useDebounce";
import usePaginationSearch from "../hooks/usePaginationSearch";
import SectionHeader from "../ui/SectionHeader";
import LoadingWrapper from "../ui/LoadingWrapper";
import AnimatedSection from "../ui/AnimatedSection";
import { DynamicIcon } from "lucide-react/dynamic";
import type { BitacoraType } from "../features/bitacora/types/Bitacora";
import Avatar from "../ui/Avatar";
import useSSE from "../hooks/useSSE";
import React from "react";
import type { DashboardEvent } from "../types/DashboardEvent";
import CustomLink from "../ui/Link";
import type { OrdenServicio } from "../features/ordenes/types/OrdenServicio";
import { historialColumns } from "../features/ordenes/table/historalColumns";
import DataTable from "react-data-table-component";
import TableEmptyComponent from "../ui/TableEmptyComponent";
import TableHeader from "../ui/TableHeader";
import TablePagination from "../ui/TablePagination";
import rowsPerPageList from "../utils/rowPerPagesList";
import { tableStyles } from "../utils/tableStyles";
import StateView from "../ui/StateView";
import type { FallaRed } from "../errors/FallaRed";
import BitacoraItem from "../features/bitacora/ui/BitacoraItem";

export default function DashboardPage() {
  //Paginación y búsqueda de historial de órdenes
  const {
    query,
    page,
    limit,
    handleQueryChange,
    handlePageChange,
    handleLimitChange,
  } = usePaginationSearch();
  //Query para obtener el historial de órdenes
  const debouncedQuery = useDebounce(query, 400);
  const historialQuery = useQuery({
    queryKey: [
      "ordenes:dashboard",
      debouncedQuery,
      page,
      limit,
    ],
    queryFn: () =>
      apiProtected
        .get("/ordenes", {
          params: {
            query:
              debouncedQuery.trim() === ""
                ? undefined
                : debouncedQuery.trim(),
            page,
            limit,
          },
        })
        .then((res) => res.data),
    placeholderData: (previousData) => previousData,
  });
  const dashboardDataQuery = useQuery({
    queryKey: ["dashboard"],
    queryFn: () =>
      apiProtected
        .get("/dashboard")
        .then((res) => res.data.data),
    placeholderData: (previousData) => previousData,
  });
  const bitacoraQuery = useQuery({
    queryKey: ["bitacora:dashboard"],
    queryFn: () =>
      apiProtected
        .get("/bitacora/dashboard")
        .then((res) => res.data.data),
    placeholderData: (previousData) => previousData,
  });

  const [kpis, setKpis] = React.useState({
    clientes: 0,
    ordenes: 0,
    personal: 0,
    ingresos: 0,
  });

  const changeKpi = (
    kpi: "clientes" | "ordenes" | "personal" | "ingresos",
    count: number,
  ) => {
    setKpis((prev) => ({
      ...prev,
      [kpi]: count,
    }));
  };

  React.useEffect(() => {
    if (dashboardDataQuery.data) {
      changeKpi(
        "clientes",
        dashboardDataQuery.data.clientesActivos || 0,
      );
      changeKpi(
        "ordenes",
        dashboardDataQuery.data.ordenesActivas || 0,
      );
      changeKpi(
        "personal",
        dashboardDataQuery.data.personalActivo || 0,
      );
      changeKpi(
        "ingresos",
        dashboardDataQuery.data.ingresos || 0,
      );
    }
  }, [dashboardDataQuery.data]);

  const client = useQueryClient();

  const { abort } = useSSE({
    url: "/sse/dashboard",
    onopen() {},
    onmessage(msg) {
      if (msg.data) {
        const data: DashboardEvent = JSON.parse(msg.data);
        if (data.event === "dashboard.movimientos") {
          client
            .invalidateQueries({
              queryKey: ["bitacora:dashboard"],
            })
            .catch(console.error);
        }
        if (data.event === "orden.finalizada") {
          client
            .invalidateQueries({
              queryKey: ["ordenes:dashboard"],
            })
            .catch(console.error);
        }
        if (data.event === "dashboard.estadisticas") {
          changeKpi(data.data.kpi, data.data.count);
        }
      }
    },
    onerror(err) {
      console.error("Canal de dashboard falló:", err);
    },
    onclose() {},
  });

  React.useEffect(() => {
    return () => {
      abort();
    };
  }, [abort]);

  const { user } = useAuth();
  return (
    <LoadingWrapper
      loading={
        historialQuery.isLoading &&
        !historialQuery.data &&
        !dashboardDataQuery.data &&
        !bitacoraQuery.data
      }
    >
      <article
        className="flex flex-col gap-4 p-4"
        aria-label="Panel de dashboard de administración del taller"
      >
        <SectionHeader
          title={`¡Bienvenido, ${user?.nombre ?? "Admin"}!`}
          subtitle="Panel de administración del taller"
          showButtons={false}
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
          ]}
          mainButtonProps={{
            onClick() {},
            text: "",
          }}
        />
        <AnimatedSection className="grid grid-cols-4 max-lg:grid-cols-2 gap-4 max-sm:grid-cols-1">
          <div className="w-full border border-surface-600 rounded px-6 py-8 flex flex-row gap-4 items-start justify-between">
            <div className="flex flex-col gap-1 items-start justify-center">
              <small className="text-surface-400 text-left">
                Clientes activos
              </small>
              <h1 className="text-left">
                {kpis.clientes || 0}
              </h1>
            </div>
            <DynamicIcon
              name="user-round-group"
              size={48}
              className="p-3 text-orange-500 bg-orange-500/20 rounded"
            />
          </div>
          <div className="w-full border border-surface-600 rounded px-6 py-8 flex flex-row gap-4 items-start justify-between">
            <div className="flex flex-col gap-1 items-start justify-center">
              <small className="text-surface-400 text-left">
                Órdenes activas
              </small>
              <h1 className="text-left">
                {kpis.ordenes || 0}
              </h1>
            </div>
            <DynamicIcon
              name="notebook"
              size={48}
              className="p-3 text-blue-500 bg-blue-500/20 rounded"
            />
          </div>
          <div className="w-full border border-surface-600 rounded px-6 py-8 flex flex-row gap-4 items-start justify-between">
            <div className="flex flex-col gap-1 items-start justify-center">
              <small className="text-surface-400 text-left">
                Personal activo
              </small>
              <h1 className="text-left">
                {kpis.personal || 0}
              </h1>
            </div>
            <DynamicIcon
              name="id-card"
              size={48}
              className="p-3 text-pink-500 bg-pink-500/20 rounded"
            />
          </div>
          <div className="w-full border border-surface-600 rounded px-6 py-8 flex flex-row gap-4 items-start justify-between">
            <div className="flex flex-col gap-1 items-start justify-center">
              <small className="text-surface-400 text-left">
                Ingreso del mes
              </small>
              <h1 className="flex gap-2 items-center justify-start text-left">
                <span className="block text-3xl">$</span>{" "}
                {kpis.ingresos || 0}
              </h1>
            </div>
            <DynamicIcon
              name="banknote"
              size={48}
              className="p-3 text-green-500 bg-green-500/20 rounded"
            />
          </div>
        </AnimatedSection>
        <div className="grid grid-cols-6 max-lg:grid-cols-1 gap-4">
          <AnimatedSection
            delay={0.5}
            className="min-lg:col-span-4 border border-surface-600 rounded p-6 flex flex-col gap-2"
          >
            <div className="flex flex-row justify-between items-center w-full gap-2">
              <small className="text-surface-400 text-left">
                Historial de órdenes
              </small>
              <CustomLink
                to={"/admin/ordenes"}
                disabled={bitacoraQuery.isFetching}
              >
                Ver todo
              </CustomLink>
            </div>
            {historialQuery.isError ? (
              <StateView
                error={historialQuery.error as FallaRed}
                retryFunction={historialQuery.refetch}
              />
            ) : (
              <LoadingWrapper
                loading={
                  historialQuery.isFetching &&
                  historialQuery.data?.data
                }
              >
                <DataTable<OrdenServicio>
                  className="users-table"
                  data={
                    historialQuery.data?.data?.items ?? []
                  }
                  subHeader={
                    <TableHeader
                      query={query}
                      handleQueryChange={handleQueryChange}
                      activeOnly={true}
                      handleActiveOnlyChange={() => {}}
                      showSwitch={false}
                      switchText=""
                      inputPlaceholder="Buscar por número de órden"
                    />
                  }
                  subHeaderWrap
                  noDataComponent={
                    <TableEmptyComponent
                      title="¡No hay órdenes finalizadas todavia!"
                      subtitle="Cuando se finalice una orden, aparecerá aquí."
                    />
                  }
                  paginationComponent={TablePagination}
                  columns={historialColumns}
                  highlightOnHover
                  responsive
                  pagination
                  paginationRowsPerPageOptions={
                    rowsPerPageList
                  }
                  onChangePage={(e) => handlePageChange(e)}
                  onChangeRowsPerPage={(e) =>
                    handleLimitChange(e)
                  }
                  paginationServer
                  paginationTotalRows={
                    historialQuery.data?.data?.pagination
                      .total ?? 0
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
              </LoadingWrapper>
            )}
          </AnimatedSection>
          <AnimatedSection
            delay={0.75}
            className="w-full min-lg:col-span-2 border border-surface-600 rounded p-6 flex flex-col gap-2"
          >
            <div className="flex flex-row justify-between items-center w-full gap-2">
              <small className="text-surface-400 text-left">
                Actividad reciente
              </small>
              <CustomLink
                to={"/admin/bitacora"}
                disabled={bitacoraQuery.isFetching}
              >
                Ver todo
              </CustomLink>
            </div>
            {bitacoraQuery.isError ? (
              <StateView
                error={bitacoraQuery.error as FallaRed}
                retryFunction={bitacoraQuery.refetch}
              />
            ) : (
              <>
                {bitacoraQuery?.data?.items.map(
                  (mov: BitacoraType) => (
                    <BitacoraItem key={mov._id} mov={mov} />
                  ),
                )}
              </>
            )}
          </AnimatedSection>
        </div>
      </article>
    </LoadingWrapper>
  );
}
