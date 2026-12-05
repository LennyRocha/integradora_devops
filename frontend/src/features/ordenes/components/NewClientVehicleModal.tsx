import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import apiProtected from "../../../api/ApiProtected";
import { toast } from "react-hot-toast";
import {
  RespuestaInvalida,
  type FallaRed,
} from "../../../errors/FallaRed";
import Button from "../../../ui/Button";
import {
  CustomSelect,
  MediumInput,
} from "../../../ui/Inputs";
import Modal from "../../../ui/Modal";
import MandatoryFieldsSpan from "../../../ui/MandatoryFieldsSpan";
import { Controller } from "react-hook-form";
import React from "react";
import type { ClienteVehiculoType } from "../types/ClienteVehiculo";
import type { VehiculoClienteAddForm } from "../../vehiculos/schemas/VehiculoClienteZod";
import useAddClienteVehiculoForm from "../forms/AddClienteVehiculoForm";
import type { VehiculoType } from "../../vehiculos/types/Vehiculo";
import { DynamicIcon } from "lucide-react/dynamic";

type Props = {
  open: boolean;
  close: () => void;
  onCreated?: (vehiculo: ClienteVehiculoType) => void;
  clienteId: string | null;
};

export default function NewClienteVehicleModal({
  open,
  close,
  onCreated,
  clienteId,
}: Readonly<Props>) {
  const client = useQueryClient();

  const [errorBack, setErrorBack] =
    React.useState<RespuestaInvalida | null>(null);

  const {
    control,
    register,
    handleSubmit,
    reset,
    clearErrors,
    formState: { errors, isValid },
  } = useAddClienteVehiculoForm();

  const mutation = useMutation({
    mutationFn: ({
      color,
      placas,
      detallesReferencia,
      vehiculo,
    }: VehiculoClienteAddForm) =>
      apiProtected.patch(
        `/clientes/vehiculo/${clienteId}`,
        {
          color,
          placas,
          detallesReferencia,
          vehiculo,
        },
      ),
    onMutate: () => {
      setErrorBack(null);
    },
    onSuccess: (response) => {
      client
        .invalidateQueries({
          queryKey: ["clientes:vehiculos", clienteId],
        })
        .catch(console.error);
      client
        .invalidateQueries({
          queryKey: ["clientes:buscar"],
        })
        .catch(console.error);
      client
        .invalidateQueries({ queryKey: ["clientes"] })
        .then(() => {
          toast.success(
            `!Vehículo agregado correctamente!`,
          );
          reset();
          close();
          if (onCreated) {
            onCreated(response.data.data);
          }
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

  const vehiculosQuery = useQuery({
    queryKey: ["vehiculos:buscar"],
    queryFn: () =>
      apiProtected
        .get("/vehiculos/buscar")
        .then((res) => res.data.data),
    placeholderData: (previousData) => previousData,
  });

  const onSubmit = (data: VehiculoClienteAddForm) => {
    clearErrors();
    mutation.mutate(data);
  };

  const onCancel = () => {
    reset();
    close();
  };
  return (
    <Modal
      open={open}
      close={onCancel}
      width={"min(600px, 100%)"}
    >
      <Modal.Header>
        <h3>Nuevo cliente</h3>
        <p className="mt-1 text-sm text-surface-400">
          Agrega un nuevo vehículo del cliente. Los campos
          con * son obligatorios.
        </p>
      </Modal.Header>
      <Modal.Body>
        <div className="flex flex-row max-sm:flex-col min-sm:gap-4 w-full">
          {vehiculosQuery.data ? (
            <Controller
              control={control}
              name="vehiculo"
              render={({ field }) => (
                <CustomSelect
                  label="Marca y modelo del vehículo"
                  placeholder="Selecciona un vehículo"
                  required
                  options={vehiculosQuery.data.map(
                    (cliente: VehiculoType) => ({
                      value: cliente._id,
                      label: `${cliente.marca} ${cliente.modelo}`,
                    }),
                  )}
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  isError={
                    !!errors.vehiculo || errorBack !== null
                  }
                  errorMessage={
                    errors.vehiculo?.message ||
                    errorBack?.errores?.vehiculo?.join(", ")
                  }
                />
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
          <MediumInput
            placeholder="Placas"
            label="Placas del vehículo (AAA999)"
            required
            maxLength={6}
            {...register("placas")}
            fullWidth
            isError={!!errors.placas || errorBack !== null}
            errorMessage={
              errors.placas?.message ||
              errorBack?.errores?.placas?.join(", ")
            }
          />
        </div>
        <div className="flex flex-row max-sm:flex-col min-sm:gap-4 w-full">
          <MediumInput
            placeholder="Detalles de referencia"
            label="Descripción física del vehículo"
            maxLength={50}
            {...register("detallesReferencia")}
            fullWidth
            required
            isError={
              !!errors.detallesReferencia ||
              errorBack !== null
            }
            errorMessage={
              errors.detallesReferencia?.message ||
              errorBack?.errores?.detallesReferencia?.join(
                ", ",
              )
            }
          />
          <MediumInput
            placeholder="Ej. Rojo, Azul, Gris"
            label="Color del vehículo"
            required
            maxLength={20}
            {...register("color")}
            fullWidth
            isError={!!errors.color || errorBack !== null}
            errorMessage={
              errors.color?.message ||
              errorBack?.errores?.color?.join(", ")
            }
          />
        </div>
        <MandatoryFieldsSpan />
      </Modal.Body>
      <Modal.Footer>
        <Button onClick={onCancel} variant="tertiary">
          Cancelar
        </Button>
        <Button
          onClick={handleSubmit(onSubmit)}
          variant="tertiary"
          disabled={!isValid}
          isWaiting={mutation.status === "pending"}
        >
          Guardar
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
