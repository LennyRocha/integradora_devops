import { useParams } from "react-router-dom";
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
import { useAuth } from "../context/AuthProvider";
import OrdenEstadoSpan from "../features/ordenes/ui/OrdenEstadoSpan";
import OrdenEstado from "../features/ordenes/types/OrdenEstado";
import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import MecanicoItem from "../features/ordenes/ui/MecanicoItem";
import Nota from "../ui/Nota";
import type { Diagnostico } from "../features/ordenes/types/Diagnostico";
import {
  ItemContenido,
  TituloSeccion,
  ItemDetalle,
} from "../ui/DetallesBlocks";
import useWatchResize from "../hooks/useWatchResize";
import CustomLink from "../ui/Link";
import OrdenFoto from "../ui/OrdenFoto";
import useGoBack from "../hooks/useGoBack";
import formatDate from "../utils/formatDate";
import type { ServicioType } from "../features/servicios/types/Servicio";
import type { Refaccion } from "../features/refacciones/types/Refaccion";
import type { Mecanico } from "../features/users/types/Mecanico";

export default function OrdenDetailsPage({
  bread,
}: Readonly<PageProps>) {
  const { id } = useParams<{ id: string }>();
  const handleGoBack = useGoBack();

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

  const vehiculo = data?.data?.cliente.vehiculos.find(
    (v) => v._id === data?.data?.vehiculo,
  );

  const notasDelay =
    data?.data?.fotosExpediente &&
    data?.data?.fotosExpediente.length > 0
      ? 1.5
      : 1.25;

  //Renderizado de la pagina de servicios
  if (isError)
    return (
      <StateView
        error={error as FallaRed}
        retryFunction={refetch}
      />
    );
  return (
    <LoadingWrapper
      loading={isLoading && !data && isFetching}
    >
      <article
        className={`flex flex-col gap-6 p-4 ${user?.rol === "recepcionista" && "mb-8"}`}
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

        <div className="flex flex-row max-md:flex-col gap-6 w-full items-start justify-center">
          <AnimatedSection className="flex flex-col gap-2 items-start justify-center w-full">
            <TituloSeccion text="Resumen" />
            <div className="h-1" />
            <ItemDetalle
              label="Número de órden"
              value={`#${data?.data?.numOrden ?? "N/A"}`}
            />
            <ItemContenido
              label="Estado de la órden"
              content={
                <OrdenEstadoSpan
                  estado={
                    data?.data?.estado ??
                    OrdenEstado.RECIBIDO
                  }
                />
              }
            />
            <ItemDetalle
              label="Fecha de registro"
              value={formatDate(
                data?.data?.createdAt,
                "N/A",
              )}
            />
            <ItemDetalle
              label="Subtotal"
              value={
                data?.data?.subtotal
                  ? `$${data?.data?.subtotal} MXN`
                  : "Por definir"
              }
            />
            <ItemDetalle
              label={
                data?.data?.estado === "cancelado"
                  ? "Fecha de cancelación"
                  : "Fecha de entrega"
              }
              value={formatDate(
                data?.data?.fechaEntrega,
                "Por definir",
              )}
            />
            <ItemDetalle
              label="Motivo del servicio"
              value={data?.data?.razonServicio ?? "N/A"}
            />
          </AnimatedSection>

          <AnimatedSection
            className="flex flex-col gap-2 items-center justify-start w-full"
            delay={0.5}
          >
            <TituloSeccion text="Datos del cliente y vehículo" />
            <div className="h-1" />
            <ItemDetalle
              label="Cliente"
              value={
                data?.data?.cliente.nombreCompleto ?? "N/A"
              }
            />
            <ItemDetalle
              label="Número de teléfono"
              value={data?.data?.cliente.telefono ?? "N/A"}
            />
            <ItemDetalle
              label="Vehículo"
              value={`${vehiculo?.vehiculo.marca ?? "N/A"} ${vehiculo?.vehiculo.modelo ?? "N/A"} (${vehiculo?.vehiculo.ano ?? "N/A"})`}
            />
            <ItemDetalle
              label="Placas"
              value={
                data?.data?.cliente.vehiculos.find(
                  (v) => v._id === data?.data?.vehiculo,
                )?.placas ?? "N/A"
              }
            />
            <ItemDetalle
              label="Categoría"
              value={
                data?.data?.cliente.vehiculos.find(
                  (v) => v._id === data?.data?.vehiculo,
                )?.vehiculo.tipo.tipo ?? "N/A"
              }
            />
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
          </AnimatedSection>
        </div>

        <div className="flex flex-row max-md:flex-col gap-6 w-full items-start justify-center">
          <AnimatedSection
            className="flex flex-col gap-2 items-start justify-center w-full"
            delay={0.75}
          >
            <TituloSeccion
              text={
                data?.data?.servicios.length === 0
                  ? "Asingación de mecánicos"
                  : "Servicios y refacciones"
              }
            />
            <div className="h-1" />
            {data?.data?.servicios.length === 0 ? (
              <MecanicosSummary
                mecanicos={data?.data?.mecanicosAsignados}
              />
            ) : (
              <>
                <ServiciosSummary
                  servicios={data?.data?.servicios ?? []}
                />
                <RefaccionesSummary
                  refacciones={
                    data?.data?.refacciones ?? []
                  }
                />
              </>
            )}
          </AnimatedSection>

          <AnimatedSection
            className="flex flex-col gap-2 items-start justify-center w-full"
            delay={1}
          >
            <TituloSeccion text={"Diagnóstico"} />
            <div className="h-1" />
            {data?.data?.diagnostico ? (
              <DiagnosticoSummary
                diagnostico={data?.data?.diagnostico}
              />
            ) : (
              <small className="text-left font-light">
                No hay diagnóstico registrado.
              </small>
            )}
          </AnimatedSection>
        </div>

        {data?.data?.fotosExpediente &&
        data?.data?.fotosExpediente.length > 0 ? (
          <AnimatedSection
            className="flex flex-col gap-3 items-start w-full"
            delay={1.25}
          >
            <TituloSeccion text="Fotografías del expediente" />

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 w-full">
              {data.data.fotosExpediente.map((foto) => (
                <OrdenFoto
                  key={foto.imagen.publicId}
                  foto={foto}
                />
              ))}
            </div>
          </AnimatedSection>
        ) : null}

        {data?.data?.notas.length ? (
          <AnimatedSection
            className="flex flex-col gap-2 items-start justify-center w-full"
            delay={notasDelay}
          >
            <TituloSeccion text="Notas" />
            <div className="h-1" />
            <NotasList notas={data?.data?.notas} />
          </AnimatedSection>
        ) : null}
      </article>
    </LoadingWrapper>
  );
}

const DiagnosticoSummary = ({
  diagnostico,
}: {
  diagnostico: Diagnostico;
}) => {
  const [showObs, setShowObs] = React.useState(false);
  return (
    <>
      <ItemDetalle
        label="Responsable"
        value={
          diagnostico.responsable.nombreCompleto ?? "N/A"
        }
      />
      <ItemDetalle
        label="Cargo adicional por diagnóstico"
        value={
          diagnostico.cargoAdicional
            ? `$${diagnostico.cargoAdicional} MXN`
            : "No aplicable"
        }
      />
      {diagnostico.observaciones.length ? (
        <ItemContenido
          label="Observaciones"
          content={
            <CustomLink
              to={""}
              disabled={false}
              onClick={() => setShowObs((prev) => !prev)}
            >
              {showObs
                ? "Ocultar observaciones"
                : "Ver observaciones"}
            </CustomLink>
          }
        />
      ) : (
        <ItemDetalle
          label="Observaciones"
          value="No hay observaciones agregadas"
        />
      )}
      <ItemDetalle
        label="Resumen del diagnóstico"
        value={diagnostico.resumen ?? "N/A"}
      />
      <AnimatePresence>
        {showObs && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{
              opacity: 1,
              height: "auto",
            }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col gap-2 w-full  p-2 rounded bg-background-800"
          >
            <NotasList notas={diagnostico.observaciones} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

const NotasList = ({ notas }: { notas: string[] }) => {
  return notas.map((nota, index) => (
    <Nota key={`${nota}-${index}`} nota={nota} />
  ));
};

const ServiciosSummary = ({
  servicios,
}: {
  servicios: ServicioType[];
}) => {
  const isSm = useWatchResize({
    pixeles: 640,
    metrica: "max",
  });

  return (
    <ItemContenido
      orientation={isSm ? "vertical" : "horizontal"}
      label="Servicios"
      content={
        <div className="w-full flex flex-col gap-2 items-start justify-start max-w-md">
          {servicios.map((servicio) => (
            <div
              key={servicio._id}
              className="flex flex-row justify-between gap-4 items-start w-full grow"
            >
              <p className="text-right font-normal">
                {servicio.nombre}
              </p>
              <p className="text-right font-normal">
                ${servicio.costo} MXN
              </p>
            </div>
          ))}
        </div>
      }
    />
  );
};

const RefaccionesSummary = ({
  refacciones,
}: {
  refacciones: Refaccion[];
}) => {
  const isSm = useWatchResize({
    pixeles: 640,
    metrica: "max",
  });

  if (refacciones.length === 0) return null;

  return (
    <ItemContenido
      orientation={isSm ? "vertical" : "horizontal"}
      label="Refacciones"
      content={
        <div className="w-full flex flex-col gap-2 items-start justify-start max-w-md">
          {refacciones.map((refaccion, idx) => (
            <div
              key={`${refaccion.nombre}-${idx}`}
              className="flex flex-row justify-between gap-4 items-start w-full grow"
            >
              <p className="text-right font-normal">
                {refaccion.nombre}
              </p>
              <p className="text-right font-normal">
                ${refaccion.costo} MXN
              </p>
            </div>
          ))}
        </div>
      }
    />
  );
};

const MecanicosSummary = ({
  mecanicos,
}: {
  mecanicos: Mecanico[];
}) => {
  const isSm = useWatchResize({
    pixeles: 640,
    metrica: "max",
  });

  const { user } = useAuth();

  if (mecanicos.length === 0)
    return (
      <span className=" font-light text-left">
        No hay mecánicos asignados
      </span>
    );

  return (
    <ItemContenido
      orientation={isSm ? "vertical" : "horizontal"}
      label="Asignado a"
      content={
        <div className="max-w-75 w-full flex flex-col gap-2 items-start justify-start">
          {mecanicos.length > 0 ? (
            mecanicos.map((mecanico) => (
              <MecanicoItem
                key={mecanico._id}
                mecanico={mecanico}
                isCurrentUser={user?.id === mecanico._id}
              />
            ))
          ) : (
            <span className=" font-light text-left">
              No hay mecánicos asignados
            </span>
          )}
        </div>
      }
    />
  );
};
