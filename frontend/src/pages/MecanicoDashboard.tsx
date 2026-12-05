import React from "react";
import { useAuth } from "../context/AuthProvider";
import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import toast from "react-hot-toast";
import apiProtected from "../api/ApiProtected";
import type { FallaRed } from "../errors/FallaRed";
import useDebounce from "../hooks/useDebounce";
import usePaginationSearch from "../hooks/usePaginationSearch";
import StateView from "../ui/StateView";
import LoadingWrapper from "../ui/LoadingWrapper";
import TableEmptyComponent from "../ui/TableEmptyComponent";
import SectionHeader from "../ui/SectionHeader";
import AnimatedSection from "../ui/AnimatedSection";
import { MediumInput } from "../ui/Inputs";
import type { OrdenEvent } from "../features/ordenes/types/OrdenEvent";
import useSSE from "../hooks/useSSE";
import ToastAccion from "../ui/ToastAccion";
import MecanicoCardView from "../features/ordenes/ui/MecanicoCard";
import type { OrdenServicio } from "../features/ordenes/types/OrdenServicio";

export default function MecanicoDashboard() {
  //Datos de usuario
  const { user } = useAuth();

  //Paginación y búsqueda
  const { query, handleQueryChange } =
    usePaginationSearch();

  //Query para obtener las órdenes del mecánico
  const debouncedQuery = useDebounce(query, 400);
  const client = useQueryClient();
  const searchIconProps = debouncedQuery
    ? { onIconPress: () => handleQueryChange("") }
    : {};

  const { data, isLoading, isError, error, refetch } =
    useQuery({
      queryKey: ["ordenes:mecanico", debouncedQuery],
      queryFn: () =>
        apiProtected
          .get(`/ordenes/mecanico/${user?.id}`, {
            params: {
              query:
                debouncedQuery.trim() === ""
                  ? undefined
                  : debouncedQuery.trim(),
            },
          })
          .then((res) => res.data),
      placeholderData: (previousData) => previousData,
    });

  // SSE para recibir notificaciones en tiempo real
  const audio = new Audio("/sounds/audio.wav");
  const { abort } = useSSE({
    url: "/sse/ordenes",
    onopen() {},
    onmessage(msg) {
      if (msg.data) {
        const data: OrdenEvent = JSON.parse(msg.data);
        if (
          data.event === "orden.modificada" ||
          data.event === "orden.estado"
        ) {
          refetch().catch(console.error);
        }
        if (data.event === "orden.mecanicos") {
          const mecanicos = data.data.to as string[];
          if (!mecanicos.includes(user?.id ?? "")) {
            audio.pause();
            audio.currentTime = 0;

            audio.play().catch((error) => {
              console.error(
                "Error reproduciendo notificación:",
                error.name,
                error.message,
              );
            });
            toast.custom((t) => (
              <ToastAccion
                t={t}
                title="¡Nueva orden asignada!"
                body="Te han asingado una nueva orden de servicio."
                icono="sticky-note"
                closeText="Aceptar"
              />
            ));
          } else {
            refetch().catch(console.error);
          }
          client
            .invalidateQueries({
              queryKey: ["ordenes:mecanico"],
            })
            .catch(console.error);
        }
      }
    },
    onerror() {},
    onclose() {},
  });

  React.useEffect(() => {
    return () => {
      abort();
    };
  }, [abort]);

  if (isError)
    return (
      <StateView
        error={error as FallaRed}
        retryFunction={refetch}
      />
    );

  return (
    <LoadingWrapper loading={isLoading && !data}>
      <article
        className="flex flex-col gap-4 p-4 min-h-full"
        aria-label="Panel de órdenes de servicio"
      >
        <SectionHeader
          title={`¡Bienvenido, ${user?.nombre}!`}
          subtitle="Aquí puedes ver todas las órdenes de servicio que se te han asignado. Mantente al tanto de las actualizaciones y gestiona tu trabajo de manera eficiente."
          breads={[
            {
              label: "Taller",
              href: "/",
              readonly: true,
            },
            {
              label: "Mecánico",
              href: `/ordenes`,
            },
          ]}
          showButtons={false}
          mainButtonProps={{
            onClick() {},
            text: "",
            icon: "plus",
          }}
        />
        {data?.length === 0 ? (
          <TableEmptyComponent
            title="¡Sin órdenes!"
            subtitle="Parece que no tienes órdenes asignadas actualmente. Por favor, espera a que se te asignen nuevas órdenes."
          />
        ) : (
          <AnimatedSection className="flex-1 flex flex-col gap-2 items-center justify-start w-full">
            <div
              className={`flex flex-col-reverse min-md:flex-row gap-2 w-full justify-between items-center`}
            >
              <div className="max-w-md w-full">
                <MediumInput
                  type="text"
                  placeholder={
                    "Buscar por número de orden, cliente o vehículo..."
                  }
                  value={debouncedQuery}
                  onChange={(e) =>
                    handleQueryChange(e.target.value)
                  }
                  fullWidth
                  icon={debouncedQuery ? "x" : "search"}
                  {...searchIconProps}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 w-full min-h-full">
              {data?.data.map((orden: OrdenServicio) => (
                <MecanicoCardView
                  key={orden._id}
                  orden={orden}
                />
              ))}
            </div>
          </AnimatedSection>
        )}
      </article>
    </LoadingWrapper>
  );
}
