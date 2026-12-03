import {
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import type { PageProps } from "../types/PageProps";
import { useQuery } from "@tanstack/react-query";
import apiProtected from "../api/ApiProtected";
import type { FallaRed } from "../errors/FallaRed";
import StateView from "../ui/StateView";
import LoadingWrapper from "../ui/LoadingWrapper";
import SectionHeader from "../ui/SectionHeader";
import AnimatedSection from "../ui/AnimatedSection";
import type { ApiResponse } from "../types/ApiResponse";
import type { OrdenServicio } from "../features/ordenes/types/OrdenServicio";
import Button from "../ui/Button";
import { useAuth } from "../context/AuthProvider";
import OrdenEstadoSpan from "../features/ordenes/ui/OrdenEstadoSpan";
import OrdenEstado from "../features/ordenes/types/OrdenEstado";
import React from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function OrdenDetailsPage({
  bread,
}: Readonly<PageProps>) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const handleGoBack = async () => {
    const path = location.state?.from || "/";
    await navigate(path);
  };

  const { user } = useAuth();
  const path = () => {
    switch (user?.rol) {
      case "recepcionista":
        return "/recepcion";
      case "administrador":
        return "/admin";
      default:
        return "/mecanico";
    }
  };

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["orden", id],
    queryFn: () =>
      apiProtected
        .get(`/ordenes/${id}`)
        .then(
          (res) => res.data as ApiResponse<OrdenServicio>,
        ),
    placeholderData: (previousData) => previousData,
    enabled: !!id,
  });
  const [showNotas, setShowNotas] = React.useState(false);
  //Renderizado de la pagina de servicios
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
        className="flex flex-col gap-4 p-4"
        aria-label="Panel de dashboard de administración del taller"
      >
        <SectionHeader
          title={
            data
              ? `Órden #${data.data?.numOrden}`
              : "Detalles de la órden"
          }
          subtitle="Panel de administración del taller"
          breads={[
            {
              label: "Taller",
              href: "/",
              readonly: true,
            },
            bread,
            {
              label: `Órden #${data?.data?.numOrden ?? ""}`,
              href: `${path}/ordenes/${id}`,
              readonly: true,
            },
          ]}
          mainButtonProps={{
            onClick: handleGoBack,
            text: "Volver",
            icon: "chevron-left",
          }}
        />
        <AnimatedSection className="flex flex-col gap-4 items-start justify-center">
          <TituloSeccion text="Resumen" />
          <ItemDetalle
            label="Motivo del servicio"
            value={data?.data?.razonServicio ?? "N/A"}
          />
          <div className="flex flex-row max-md:flex-col min-sm:gap-4 w-full">
            <ItemDetalle
              label="Número de órden"
              value={`#${data?.data?.numOrden ?? "N/A"}`}
            />
            <ItemDetalle
              label="Subtotal"
              value={
                data?.data?.subtotal
                  ? `$${data?.data?.subtotal} MXN`
                  : "Por definir"
              }
            />
          </div>
          <div className="flex flex-row max-md:flex-col min-sm:gap-4 w-full">
            <ItemDetalle
              label="Fecha de registro"
              value={
                data?.data?.createdAt
                  ? new Date(
                      data?.data?.createdAt,
                    ).toLocaleString("es-MX")
                  : "N/A"
              }
            />
            <ItemDetalle
              label="Fecha de entrega"
              value={
                data?.data?.fechaEntrega
                  ? new Date(
                      data?.data?.fechaEntrega,
                    ).toLocaleString("es-MX")
                  : "Por definir"
              }
            />
          </div>
          <div className="flex flex-row max-md:flex-col min-sm:gap-4 w-full">
            <div className="flex flex-col gap-1 items-start justify-center w-full">
              <small className="text-surface-400 text-left font-light">
                Estado de la órden
              </small>
              <OrdenEstadoSpan
                estado={
                  data?.data?.estado ?? OrdenEstado.RECIBIDO
                }
              />
            </div>
            {data?.data?.notas.length ? (
              <div className="flex flex-col gap-1 items-start justify-center w-full">
                <small className="text-surface-400 text-left font-light">
                  Notas
                </small>
                <Button
                  size="small"
                  onClick={() =>
                    setShowNotas((prev) => !prev)
                  }
                >
                  Ver notas
                </Button>
              </div>
            ) : (
              <ItemDetalle
                label="Notas"
                value="No hay notas agregadas"
              />
            )}
          </div>
          <AnimatePresence>
            {showNotas && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col gap-2 w-full  p-2 rounded bg-background-800"
              >
                {data?.data?.notas.map((nota, index) => (
                  <div
                    key={`${nota}-${index}`}
                    className="flex flex-col gap-1 items-start justify-center w-full"
                  >
                    <p className="text-left font-normal">
                      {nota}
                    </p>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </AnimatedSection>
        <AnimatedSection
          className="flex flex-col gap-4 items-start justify-center"
          delay={0.5}
        >
          <TituloSeccion text="Datos del cliente" />
          <div className="flex flex-row max-md:flex-col min-sm:gap-4 w-full">
            <ItemDetalle
              label="Nombre del cliente"
              value={
                data?.data?.cliente.nombreCompleto ?? "N/A"
              }
            />
            <ItemDetalle
              label="Número de teléfono"
              value={data?.data?.cliente.telefono ?? "N/A"}
            />
          </div>
          <div className="flex flex-row max-md:flex-col min-sm:gap-4 w-full">
            <ItemDetalle
              label="Vehículo"
              value={`${data?.data?.cliente.vehiculos.find((v) => v._id === data?.data?.vehiculo)?.vehiculo.marca ?? "N/A"} ${data?.data?.cliente.vehiculos.find((v) => v._id === data?.data?.vehiculo)?.vehiculo.modelo ?? "N/A"}`}
            />
            <ItemDetalle
              label="Placas"
              value={
                data?.data?.cliente.vehiculos.find(
                  (v) => v._id === data?.data?.vehiculo,
                )?.placas ?? "N/A"
              }
            />
          </div>
          <div className="flex flex-row max-md:flex-col min-sm:gap-4 w-full">
            <ItemDetalle
              label="Año"
              value={`${data?.data?.cliente.vehiculos.find((v) => v._id === data?.data?.vehiculo)?.vehiculo.ano ?? "N/A"}`}
            />
            <ItemDetalle
              label="Categoría"
              value={
                data?.data?.cliente.vehiculos.find(
                  (v) => v._id === data?.data?.vehiculo,
                )?.vehiculo.tipo.tipo ?? "N/A"
              }
            />
          </div>
          <div className="flex flex-row max-md:flex-col min-sm:gap-4 w-full">
            <ItemDetalle
              label="Color"
              value={`${data?.data?.cliente.vehiculos.find((v) => v._id === data?.data?.vehiculo)?.color ?? "N/A"}`}
            />
            <ItemDetalle
              label="Detalles de referencia"
              value={
                data?.data?.cliente.vehiculos.find(
                  (v) => v._id === data?.data?.vehiculo,
                )?.detallesReferencia ?? "N/A"
              }
            />
          </div>
        </AnimatedSection>
        <AnimatedSection
          className="flex flex-col gap-4 items-start justify-center"
          delay={1}
        >
          <TituloSeccion text="Datos de la órden" />
        </AnimatedSection>
        <AnimatedSection
          className="flex flex-col gap-4 items-start justify-center"
          delay={1.25}
        >
          <TituloSeccion text="Diagnóstico" />
          {data?.data?.diagnostico ? (
            <ItemDetalle
              label="Diagnóstico"
              value={
                data?.data?.diagnostico.resumen ?? "N/A"
              }
            />
          ) : (
            <div className="flex items-center justify-between w-full gap-2">
              <span className="text-surface-400 font-light text-left">
                No hay diagnóstico registrado
              </span>
              <Button iconName="plus">Agregar</Button>
            </div>
          )}
        </AnimatedSection>
      </article>
    </LoadingWrapper>
  );
}

const TituloSeccion = ({ text }: { text: string }) => (
  <h4 className="text-surface-400 w-full pb-1 border-b border-surface-500 text-left ">
    {text}
  </h4>
);

const ItemDetalle = ({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) => (
  <div className="flex flex-col gap-1 items-start justify-center w-full">
    <small className="text-surface-400 text-left font-light">
      {label}
    </small>
    <h6 className="text-left font-normal">
      {value ?? "N/A"}
    </h6>
  </div>
);
