/* eslint-disable react-hooks/set-state-in-effect */
import type { PageProps } from "../types/PageProps";
import SectionHeader from "../ui/SectionHeader";
import TableroCol from "../features/ordenes/components/TableroCol";
import "../css/tablero.css";
import { useNavigate } from "react-router-dom";
import apiProtected from "../api/ApiProtected";
import {
  useMutation,
  useQuery,
} from "@tanstack/react-query";
import LoadingWrapper from "../ui/LoadingWrapper";
import AnimatedSection from "../ui/AnimatedSection";
import StateView from "../ui/StateView";
import {
  RespuestaInvalida,
  type FallaRed,
} from "../errors/FallaRed";
import { useAuth } from "../context/AuthProvider";
import { DragDropProvider } from "@dnd-kit/react";
import React from "react";
import type { OrdenServicio } from "../features/ordenes/types/OrdenServicio";
import type { OrdenCard } from "../types/OrdenCard";
import OrdenItem from "../features/ordenes/components/OrdenItem";
import type { EstadoMutationProps } from "../features/ordenes/types/EstadoMutationProps";
import toast from "react-hot-toast";
import type OrdenEstado from "../features/ordenes/types/OrdenEstado";
import { seccionesTablero } from "../features/ordenes/utils/tableroVariantes";
import type { TableroSection } from "../features/ordenes/types/TableroSection";

export default function OrdenesPage({
  bread,
}: Readonly<PageProps>) {
  const { user } = useAuth();
  const path =
    user?.rol === "recepcionista" ? "/recepcion" : "/admin";
  const navigate = useNavigate();
  //Query para obtener las órdenes
  const { data, isLoading, isError, error, refetch } =
    useQuery({
      queryKey: ["ordenes"],
      queryFn: () =>
        apiProtected
          .get("/ordenes/buscar")
          .then((res) => res.data),
      placeholderData: (previousData) => previousData,
    });

  const mutation = useMutation({
    mutationFn: ({ id, newEstado }: EstadoMutationProps) =>
      apiProtected.patch(`/ordenes/status/${id}`, {
        estado: newEstado,
      }),
    onSuccess: (response) => {
      refetch().catch(console.error);
      toast.success(`!${response.data.message}!`);
    },
    onError: (error: FallaRed) => {
      toast.error(`!${error.message}!`);
    },
  });
  const [ordenes, setOrdenes] = React.useState<OrdenCard[]>(
    data?.data || [],
  );
  React.useEffect(() => {
    if (data?.data) {
      setOrdenes(
        data.data.map((o: OrdenServicio) => {
          let estado = "recibidas";
          if (
            o.estado === "en_diagnostico" ||
            o.estado === "esperando_refacciones"
          ) {
            estado = "revision";
          }
          if (o.estado === "listo") {
            estado = "listas";
          }
          if (o.estado === "pendiente") {
            estado = "pendientes";
          }
          return {
            tag: estado,
            orden: o,
          };
        }),
      );
    }
  }, [data]);
  const switchColumn = React.useCallback(
    (tag: TableroSection, id: string) => {
      if (ordenes.length > 0) {
        const found = ordenes.some(
          (o: OrdenCard) => o.orden._id === id,
        );
        if (found) {
          setOrdenes((prev) =>
            prev.map((o: OrdenCard) => {
              if (o.orden._id === id) {
                return {
                  ...o,
                  tag,
                };
              }
              return o;
            }),
          );
        }
      }
    },
    [ordenes],
  );
  //Renderizado de la pagina de órdenes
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
        className="flex flex-col gap-4 p-4 h-full"
        aria-label="Panel de órdenes de servicio"
      >
        <SectionHeader
          title="Órdenes de servicio"
          subtitle="Administra las órdenes de servicio del taller"
          breads={[
            {
              label: "Taller",
              href: "/",
              readonly: true,
            },
            bread,
            {
              label: "Órdenes",
              href: `${path}/ordenes`,
            },
          ]}
          mainButtonProps={{
            onClick() {
              void Promise.resolve(
                navigate(`${path}/ordenes/nueva`),
              );
            },
            text: "Nueva órden",
            icon: "plus",
          }}
        />
        <AnimatedSection className="flex snap-x snap-mandatory gap-4 overflow-x-auto lg:grid lg:grid-cols-4 lg:overflow-visible h-full ">
          <DragDropProvider
            onDragEnd={(event) => {
              if (event.canceled) return;

              const { target, source } = event.operation;

              const actual = seccionesTablero.find(
                (s) => s === target?.id,
              );

              if (source?.data.tag === actual) return;

              let nextEstado: OrdenEstado = "recibido";
              switch (actual) {
                case "pendientes":
                  nextEstado = "pendiente";
                  break;
                case "revision":
                  nextEstado = "en_diagnostico";
                  break;
                case "listas":
                  nextEstado = "listo";
                  break;
              }

              const eventIndex = seccionesTablero.findIndex(
                (s) => s === target?.id,
              );

              const currentIndex =
                seccionesTablero.findIndex(
                  (s) => s === source?.data.tag,
                );

              if (eventIndex < currentIndex) return;

              switchColumn(
                target?.id as TableroSection,
                source?.data?.orden._id as string,
              );
              mutation
                .mutateAsync({
                  id: source?.data?.orden._id as string,
                  newEstado: nextEstado,
                })
                .catch((error) => {
                  if (
                    !(error instanceof RespuestaInvalida)
                  ) {
                    switchColumn(
                      actual as TableroSection,
                      source?.data?.orden._id as string,
                    );
                  }
                });
            }}
            onBeforeDragStart={(event) => {
              console.log(event);
            }}
          >
            <TableroCol
              variant="recibidas"
              count={
                ordenes.filter(
                  (o: OrdenCard) => o.tag === "recibidas",
                ).length
              }
            >
              {ordenes.some(
                (o: OrdenCard) => o.tag === "recibidas",
              ) &&
                ordenes
                  .filter(
                    (o: OrdenCard) => o.tag === "recibidas",
                  )
                  .map((o: OrdenCard) => (
                    <OrdenItem
                      key={o.orden._id}
                      orden={o}
                      canDrag
                    />
                  ))}
            </TableroCol>
            <TableroCol
              variant="pendientes"
              count={
                ordenes.filter(
                  (o: OrdenCard) => o.tag === "pendientes",
                ).length
              }
            >
              {ordenes.some(
                (o: OrdenCard) => o.tag === "pendientes",
              ) &&
                ordenes
                  .filter(
                    (o: OrdenCard) =>
                      o.tag === "pendientes",
                  )
                  .map((o: OrdenCard) => (
                    <OrdenItem
                      key={o.orden._id}
                      orden={o}
                      canDrag
                    />
                  ))}
            </TableroCol>
            <TableroCol
              variant="revision"
              count={
                ordenes.filter(
                  (o: OrdenCard) => o.tag === "revision",
                ).length
              }
            >
              {ordenes.some(
                (o: OrdenCard) => o.tag === "revision",
              ) &&
                ordenes
                  .filter(
                    (o: OrdenCard) => o.tag === "revision",
                  )
                  .map((o: OrdenCard) => (
                    <OrdenItem
                      key={o.orden._id}
                      orden={o}
                      canDrag
                    />
                  ))}
            </TableroCol>
            <TableroCol
              variant="listas"
              count={
                ordenes.filter(
                  (o: OrdenCard) => o.tag === "listas",
                ).length
              }
            >
              {ordenes.some(
                (o: OrdenCard) => o.tag === "listas",
              ) &&
                ordenes
                  .filter(
                    (o: OrdenCard) => o.tag === "listas",
                  )
                  .map((o: OrdenCard) => (
                    <OrdenItem
                      key={o.orden._id}
                      orden={o}
                      canDrag
                    />
                  ))}
            </TableroCol>
          </DragDropProvider>
        </AnimatedSection>
      </article>
    </LoadingWrapper>
  );
}
