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
import { MediumInput } from "../../../ui/Inputs";
import Modal from "../../../ui/Modal";
import React from "react";
import type { ClienteVehiculoType } from "../../ordenes/types/ClienteVehiculo";
import useUpdateClientVehicleForm from "../forms/UpdateClientVehicleForm";
import type { VehiculoClienteUpdateForm } from "../../vehiculos/schemas/VehiculoClienteZod";

type Props = {
  vehic: ClienteVehiculoType;
  open: boolean;
  close: () => void;
  clienteId: string | null;
};

export default function ModifyClienteVehiculoModal({
  vehic,
  open,
  close,
  clienteId,
}: Readonly<Props>) {
  const client = useQueryClient();

  const [errorBack, setErrorBack] =
    React.useState<RespuestaInvalida | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    clearErrors,
    formState: { errors, isValid, isDirty },
  } = useUpdateClientVehicleForm(vehic);

  const mutation = useMutation({
    mutationFn: ({
      color,
      placas,
      detallesReferencia,
    }: VehiculoClienteUpdateForm) =>
      apiProtected.patch(
        `/clientes/vehiculo/${vehic._id}/cliente/${clienteId}`,
        {
          color,
          placas,
          detallesReferencia,
        },
      ),
    onMutate: () => {
      setErrorBack(null);
    },
    onSuccess: (response) => {
      client
        .invalidateQueries({
          queryKey: ["clientes:buscar"],
        })
        .catch(console.error);
      client
        .invalidateQueries({
          queryKey: ["clientes"],
        })
        .then(() => {
          close();
          toast.success(`!${response.data.message}!`);
          reset();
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

  const onSubmit = (data: VehiculoClienteUpdateForm) => {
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
        <h3>Modificar vehículo del cliente</h3>
        <p className="mt-1 text-sm text-surface-400">
          Modifica los datos del vehículo del cliente. Los
          campos con * son obligatorios.
        </p>
      </Modal.Header>
      <Modal.Body>
        <div className="flex flex-row max-sm:flex-col min-sm:gap-4 w-full">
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
        <span className="text-sm text-surface-300">
          Ultima modificación:{" "}
          {new Date(vehic.updatedAt).toLocaleString(
            "es-MX",
          )}
        </span>
      </Modal.Body>
      <Modal.Footer>
        <Button onClick={onCancel} variant="tertiary">
          Cancelar
        </Button>
        <Button
          onClick={handleSubmit(onSubmit)}
          variant="tertiary"
          disabled={!isValid || !isDirty}
          isWaiting={mutation.status === "pending"}
        >
          Actualizar
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
