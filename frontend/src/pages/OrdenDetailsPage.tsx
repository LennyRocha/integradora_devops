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
import MecanicoItem from "../features/ordenes/ui/MecanicoItem";
import useModal from "../hooks/useModal";
import OrdenNotasModal from "../features/ordenes/components/OrdenNotasModal";
import OrdenMecanicosModal from "../features/ordenes/components/OrdenMecanicosModal";
import OrdenConfirmarModal from "../features/ordenes/components/OrdenConfirmarModal";
import OrdenCancelarModal from "../features/ordenes/components/OrdenCancelarModal";
import DiagnosticoModal from "../features/ordenes/components/DiagnosticoModal";
import Nota from "../ui/Nota";
import type { Diagnostico } from "../features/ordenes/types/Diagnostico";
import {
  ItemContenido,
  TituloSeccion,
  ItemDetalle,
} from "../ui/DetallesBlocks";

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

  const { data, isLoading, isError, error, refetch } =
    useQuery({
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

  const fotosModal = useModal();
  const mecanicosModal = useModal();
  const notasModal = useModal();
  const cancelarModal = useModal();
  const entregarModal = useModal();
  const diagnosticoModal = useModal();
  const complementosModal = useModal();

  const puedeAgregarDiagnostico =
    data?.data?.estado !== OrdenEstado.RECIBIDO &&
    data?.data?.estado !== OrdenEstado.PENDIENTE;

  //Renderizado de la pagina de servicios
  if (isError)
    return (
      <StateView
        error={error as FallaRed}
        retryFunction={refetch}
      />
    );
  return (
    <>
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
              {data?.data?.notas.length ? (
                <ItemContenido
                  label="Notas"
                  content={
                    <Button
                      size="small"
                      onClick={() =>
                        setShowNotas((prev) => !prev)
                      }
                    >
                      Ver notas
                    </Button>
                  }
                />
              ) : (
                <ItemContenido
                  label="Notas"
                  content={
                    <Button
                      size="small"
                      onClick={() =>
                        notasModal.openModal(
                          data?.data?._id ?? "",
                        )
                      }
                    >
                      Agregar notas
                    </Button>
                  }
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
                    <Nota
                      key={`${nota}-${index}`}
                      nota={nota}
                    />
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
                  data?.data?.cliente.nombreCompleto ??
                  "N/A"
                }
              />
              <ItemDetalle
                label="Número de teléfono"
                value={
                  data?.data?.cliente.telefono ?? "N/A"
                }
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

          {puedeAgregarDiagnostico && (
            <AnimatedSection
              className="flex flex-col gap-4 items-start justify-center"
              delay={0.75}
            >
              <TituloSeccion text="Diagnóstico" />
              {data?.data?.diagnostico ? (
                <DiagnosticoSummary
                  diagnostico={data?.data?.diagnostico}
                />
              ) : (
                <ItemContenido
                  label="No hay diagnóstico registrado"
                  content={
                    user?.rol === "recepcionista" ? (
                      <small className="text-surface-400 text-left font-light">
                        No hay diagnóstico registrado. Por
                        favor, solicita a un mecánico que
                        registre el diagnóstico de la órden.
                      </small>
                    ) : (
                      <Button
                        iconName="plus"
                        onClick={() =>
                          diagnosticoModal.openModal(
                            data?.data?._id ?? "",
                          )
                        }
                      >
                        Agregar
                      </Button>
                    )
                  }
                />
              )}
            </AnimatedSection>
          )}

          <AnimatedSection
            className="flex flex-col gap-4 items-start justify-center"
            delay={puedeAgregarDiagnostico ? 1 : 0.75}
          >
            <TituloSeccion text="Datos de la órden" />
            <ItemContenido
              label="Mecánicos asignados"
              {...(user?.rol !== "mecanico" &&
              (data?.data?.estado ===
                OrdenEstado.RECIBIDO ||
                data?.data?.estado ===
                  OrdenEstado.PENDIENTE)
                ? {
                    onClick: () =>
                      mecanicosModal.openModal(
                        data?.data?._id ?? "",
                      ),
                    buttonText: "Asignar mecánicos",
                  }
                : {})}
              content={
                data?.data?.mecanicosAsignados.length ? (
                  <div className="flex flex-col gap-1 items-start justify-center w-full">
                    {data?.data?.mecanicosAsignados.map(
                      (mecanico) => (
                        <MecanicoItem
                          mecanico={mecanico}
                          isCurrentUser={
                            user?.id === mecanico._id
                          }
                          key={mecanico._id}
                        />
                      ),
                    )}
                  </div>
                ) : (
                  <span className="text-surface-400 font-light text-left">
                    No hay mecánicos asignados
                  </span>
                )
              }
            />
            <ItemContenido
              label="Servicios solicitados"
              content={
                <div className="flex flex-row max-md:flex-col min-sm:gap-4 w-full">
                  {JSON.stringify(
                    data?.data?.servicios,
                    null,
                    2,
                  )}
                  {JSON.stringify(
                    data?.data?.refacciones,
                    null,
                    2,
                  )}
                </div>
              }
            />
          </AnimatedSection>
        </article>
      </LoadingWrapper>
      <DiagnosticoModal
        open={diagnosticoModal.isOpen}
        close={diagnosticoModal.closeModal}
        id={diagnosticoModal.id ?? ""}
      />
      <OrdenCancelarModal
        open={cancelarModal.isOpen}
        close={cancelarModal.closeModal}
        id={cancelarModal.id ?? ""}
      />
      <OrdenConfirmarModal
        open={entregarModal.isOpen}
        close={entregarModal.closeModal}
        id={entregarModal.id ?? ""}
      />
      {/* <OrdenFotosModal
        open={fotosModal.isOpen}
        close={fotosModal.closeModal}
        id={data?.data?._id}
        list={data?.data?.fotosExpediente}
      /> */}
      <OrdenNotasModal
        open={notasModal.isOpen}
        close={notasModal.closeModal}
        id={notasModal.id ?? ""}
        list={data?.data?.notas || []}
      />
      <OrdenMecanicosModal
        open={mecanicosModal.isOpen}
        close={mecanicosModal.closeModal}
        id={mecanicosModal.id ?? ""}
        list={
          data?.data?.mecanicosAsignados.map(
            (m) => m._id,
          ) ?? []
        }
      />
    </>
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
        label="Resumen del diagnóstico"
        value={diagnostico.resumen ?? "N/A"}
      />
      <div className="flex flex-row max-md:flex-col min-sm:gap-4 w-full">
        <ItemDetalle
          label="Cargo adicional por diagnóstico"
          value={
            diagnostico.cargoAdicional
              ? `$${diagnostico.cargoAdicional} MXN`
              : "No aplicable"
          }
        />
        <ItemDetalle
          label="Responsable"
          value={
            diagnostico.responsable.nombreCompleto ?? "N/A"
          }
        />
        {diagnostico.observaciones.length ? (
          <ItemContenido
            label="Observaciones"
            content={
              <Button
                size="small"
                onClick={() => setShowObs((prev) => !prev)}
              >
                Ver observaciones
              </Button>
            }
          />
        ) : (
          <ItemDetalle
            label="Observaciones"
            value="No hay observaciones agregadas"
          />
        )}
      </div>{" "}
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
            {diagnostico.observaciones.map(
              (nota, index) => (
                <Nota
                  key={`${nota}-${index}`}
                  nota={nota}
                />
              ),
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
