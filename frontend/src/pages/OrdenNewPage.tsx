import React from "react";
import type { PageProps } from "../types/PageProps";
import SectionHeader from "../ui/SectionHeader";
import { useNavigate } from "react-router-dom";
import AnimatedSection from "../ui/AnimatedSection";
import {
  CustomSelect,
  CustomTextArea,
  MediumInput,
} from "../ui/Inputs";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import apiProtected from "../api/ApiProtected";
import type { ClienteType } from "../features/clientes/types/Cliente";
import useAddOrdenForm from "../features/ordenes/forms/AddOrdenForm";
import {
  RespuestaInvalida,
  type FallaRed,
} from "../errors/FallaRed";
import { DynamicIcon } from "lucide-react/dynamic";
import { Controller } from "react-hook-form";
import toast from "react-hot-toast";
import type { OrdenAddForm } from "../features/ordenes/schemas/OrdenZod";
import type { ClienteVehiculoType } from "../features/ordenes/types/ClienteVehiculo";
import Button from "../ui/Button";
import { Plus } from "lucide-react";
import NewClienteModal from "../features/clientes/components/NewClientModal";
import NewClienteVehicleModal from "../features/ordenes/components/NewClientVehicleModal";
import MandatoryFieldsSpan from "../ui/MandatoryFieldsSpan";
import useWatchResize from "../hooks/useWatchResize";
import { useAuth } from "../context/AuthProvider";

export default function OrdenNewPage({
  bread,
}: Readonly<PageProps>) {
  const isSm = useWatchResize({
    pixeles: 768,
    metrica: "max",
  });

  const { user } = useAuth();
  const path =
    user?.rol === "recepcionista"
      ? "/recepcion"
      : "/admin/ordenes";

  const navigate = useNavigate();
  const client = useQueryClient();

  const [errorBack, setErrorBack] =
    React.useState<RespuestaInvalida | null>(null);

  const {
    control,
    register,
    handleSubmit,
    reset,
    clearErrors,
    setValue,
    formState: { errors, isValid },
  } = useAddOrdenForm();

  const [cliente, setCliente] =
    React.useState<ClienteType | null>(null);

  const mutation = useMutation({
    mutationFn: ({
      notas,
      razonServicio,
      cliente,
      vehiculo,
    }: OrdenAddForm) =>
      apiProtected.post("/ordenes", {
        notas,
        razonServicio,
        cliente,
        vehiculo,
      }),
    onMutate: () => {
      setErrorBack(null);
    },
    onSuccess: (response) => {
      client
        .invalidateQueries({
          queryKey: ["dashboard"],
        })
        .catch(console.error);
      client
        .invalidateQueries({ queryKey: ["ordenes"] })
        .then(() => {
          toast.success(`!${response.data.message}!`);
          reset();
          void Promise.resolve(
            navigate(path, { replace: true }),
          );
        })
        .catch(console.error);
    },
    onError: (error: FallaRed) => {
      if (error instanceof RespuestaInvalida) {
        setErrorBack(error);
      }
      toast.error(
        error.message ??
          "Ocurrió un error al procesar la solicitud. Por favor, intenta de nuevo.",
      );
    },
  });

  const clientesQuery = useQuery({
    queryKey: ["clientes:buscar"],
    queryFn: () =>
      apiProtected
        .get("/clientes/buscar")
        .then((res) => res.data.data),
    placeholderData: (previousData) => previousData,
  });

  const [currentNota, setCurrentNota] = React.useState("");
  const [notasList, setNotasList] = React.useState<
    string[]
  >([]);

  const onSubmit = (data: OrdenAddForm) => {
    clearErrors();
    mutation.mutate(data);
  };

  const [addClienteModalOpen, setAddClienteModalOpen] =
    React.useState(false);
  const [addVehiculoModalOpen, setAddVehiculoModalOpen] =
    React.useState(false);

  return (
    <article
      className="flex flex-col gap-4 p-4 h-full"
      aria-label="Panel de órdenes de servicio"
    >
      <SectionHeader
        title="Nueva órden de servicio"
        subtitle="Crea una nueva órden de servicio para un cliente"
        breads={[
          {
            label: "Taller",
            href: "/",
            readonly: true,
          },
          bread,
          {
            label: "Órdenes",
            href: path,
          },
          {
            label: "Nueva órden",
            href: `${path}/nueva`,
          },
        ]}
        mainButtonProps={{
          onClick() {
            void Promise.resolve(
              navigate(path, { replace: true }),
            );
          },
          text: "Volver",
          icon: "chevron-left",
        }}
      />
      <AnimatedSection className="flex flex-col gap-4 w-full">
        <div className="flex flex-row max-sm:flex-col min-sm:gap-4 w-full">
          {clientesQuery.data ? (
            <Controller
              control={control}
              name="cliente"
              render={({ field }) => (
                <div className="w-full flex gap-2 items-end justify-end max-sm:mt-2">
                  <CustomSelect
                    label="Cliente"
                    placeholder="Selecciona un cliente"
                    required
                    options={clientesQuery.data.map(
                      (cliente: ClienteType) => ({
                        value: cliente._id,
                        label: `${cliente.nombreCompleto}`,
                      }),
                    )}
                    value={field.value}
                    onChange={(value) => {
                      const selectedCliente =
                        clientesQuery.data.find(
                          (c: ClienteType) =>
                            c._id === value,
                        ) || null;
                      setCliente(selectedCliente);
                      field.onChange(value);
                    }}
                    fullWidth
                    isError={
                      !!errors.cliente || errorBack !== null
                    }
                    errorMessage={
                      errors.cliente?.message ||
                      errorBack?.errores?.cliente?.join(
                        ", ",
                      )
                    }
                  />
                  <Button
                    iconButton
                    onClick={() =>
                      setAddClienteModalOpen(true)
                    }
                    title="Registrar un nuevo cliente"
                  >
                    <Plus size={24} />
                  </Button>
                </div>
              )}
            />
          ) : (
            <div className="flex w-full items-center justify-end">
              <DynamicIcon
                name="loader-circle"
                size={24}
                className="shrink-0 animate-spin"
              />
            </div>
          )}
          {cliente ? (
            <Controller
              control={control}
              name="vehiculo"
              render={({ field }) => (
                <div className="w-full flex gap-2 items-end justify-center max-sm:mt-2">
                  <CustomSelect
                    label="Vehículo del cliente"
                    placeholder="Selecciona el vehículo del cliente"
                    required
                    options={cliente.vehiculos.map(
                      (vehiculo: ClienteVehiculoType) => ({
                        value: vehiculo._id,
                        label: `${vehiculo.vehiculo.marca} ${vehiculo.vehiculo.modelo} (${vehiculo.vehiculo.ano})`,
                      }),
                    )}
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    isError={
                      !!errors.vehiculo ||
                      errorBack !== null
                    }
                    errorMessage={
                      errors.vehiculo?.message ||
                      errorBack?.errores?.vehiculo?.join(
                        ", ",
                      )
                    }
                  />
                  <Button
                    iconButton
                    onClick={() =>
                      setAddVehiculoModalOpen(true)
                    }
                    title="Registrar un vehículo para el cliente"
                  >
                    <Plus size={24} />
                  </Button>
                </div>
              )}
            />
          ) : (
            <div className="flex w-full items-center justify-center"></div>
          )}
        </div>
        <CustomTextArea
          label="razón del servicio"
          placeholder="Descripción breve del servicio"
          required
          {...register("razonServicio")}
          isError={
            !!errors.razonServicio || errorBack !== null
          }
          errorMessage={
            errors.razonServicio?.message ||
            errorBack?.errores?.razonServicio?.join(", ")
          }
          maxLength={100}
          rows={3}
        />
        <MediumInput
          label="Notas (opcional)"
          placeholder="Máximo 10 notas"
          maxLength={50}
          icon="sticky-note-plus"
          value={currentNota}
          onChange={(e) => setCurrentNota(e.target.value)}
          onIconPress={() => {
            if (currentNota.trim() !== "") {
              if (notasList.length < 10) {
                setNotasList([...notasList, currentNota]);
                setValue(
                  "notas",
                  [...notasList, currentNota],
                  {
                    shouldDirty: true,
                    shouldValidate: true,
                  },
                );
                setCurrentNota("");
              } else {
                toast.error(
                  "No se pueden agregar más de 10 notas",
                );
              }
            }
          }}
          isError={!!errors.notas || errorBack !== null}
          errorMessage={
            errors.notas?.message ||
            errorBack?.errores?.notas?.join(", ")
          }
        />
        {notasList.length > 0 && (
          <ul className="list-disc list-inside">
            {notasList.map((nota, index) => (
              <li
                key={`${nota}-${index}`}
                className="flex justify-between items-center"
              >
                <span>{nota}</span>
                <button
                  type="button"
                  className="text-red-500 hover:text-red-700 ml-2 rounded p-2 transition-colors duration-150 hover:bg-background-800"
                  onClick={() => {
                    setNotasList(
                      notasList.filter(
                        (_, i) => i !== index,
                      ),
                    );
                    setValue(
                      "notas",
                      notasList.filter(
                        (_, i) => i !== index,
                      ),
                      {
                        shouldDirty: true,
                      },
                    );
                  }}
                >
                  <DynamicIcon name="trash" size={20} />
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="flex w-full justify-start items-center">
          <MandatoryFieldsSpan />
        </div>

        <div className="flex w-full min-sm:justify-end max-sm:justify-center items-center mb-4">
          <Button
            fullWidth={isSm}
            disabled={!isValid}
            onClick={handleSubmit(onSubmit)}
            isWaiting={mutation.status === "pending"}
          >
            Guardar
          </Button>
        </div>
      </AnimatedSection>
      <NewClienteModal
        open={addClienteModalOpen}
        close={() => setAddClienteModalOpen(false)}
        onCreated={async (newCliente) => {
          const { data } = await clientesQuery.refetch();

          const updatedCliente = data?.find(
            (c: ClienteType) => c._id === newCliente._id,
          );

          if (updatedCliente) {
            setCliente(updatedCliente);
            setValue("cliente", updatedCliente._id, {
              shouldDirty: true,
              shouldValidate: true,
            });
          }
        }}
      />
      <NewClienteVehicleModal
        clienteId={cliente?._id ?? null}
        open={addVehiculoModalOpen}
        close={() => setAddVehiculoModalOpen(false)}
        onCreated={async () => {
          const { data } = await clientesQuery.refetch();

          const updatedCliente = data?.find(
            (c: ClienteType) => c._id === cliente?._id,
          );

          if (updatedCliente) {
            setCliente(updatedCliente);
          }
        }}
      />
    </article>
  );
}
