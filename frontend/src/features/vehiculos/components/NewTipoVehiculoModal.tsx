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
import MandatoryFieldsSpan from "../../../ui/MandatoryFieldsSpan";
import type { TipoVehiculoType } from "../types/TipoVehiculo";
import { DynamicIcon } from "lucide-react/dynamic";
import type { TipoVehiculoForm } from "../schemas/TipoVehiculoZod";
import useVehicleTypeForm from "../forms/TipoVehiculoForm";
import Chip from "../../../ui/Chip";
import React from "react";

type Props = {
  open: boolean;
  close: () => void;
};

export default function NewTipoVehiculoModal({
  open,
  close,
}: Readonly<Props>) {
  const client = useQueryClient();

  const [errorBack, setErrorBack] =
    React.useState<RespuestaInvalida | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    clearErrors,
    formState: { errors, isValid },
  } = useVehicleTypeForm();

  const mutation = useMutation({
    mutationFn: ({ tipo }: TipoVehiculoForm) =>
      apiProtected.post("/tipos-vehiculos", {
        tipo,
      }),
    onMutate: () => {
      setErrorBack(null);
    },
    onSuccess: () => {
      client
        .invalidateQueries({ queryKey: ["tiposVehiculos"] })
        .catch(console.error);
      client
        .invalidateQueries({ queryKey: ["vehiculos"] })
        .then(() => {
          toast.success(
            `!Categoría agregada correctamente!`,
          );
          reset();
          close();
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

  const tiposQuery = useQuery({
    queryKey: ["tiposVehiculos"],
    queryFn: () =>
      apiProtected
        .get("/tipos-vehiculos")
        .then((response) => response.data.data),
    placeholderData: (previousData) => previousData,
  });

  const onSubmit = (data: TipoVehiculoForm) => {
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
        <h3>Nueva categoría</h3>
        <p className="mt-1 text-sm text-surface-400">
          Agrega una nueva categoría de vehículo. Los campos
          con * son obligatorios.
        </p>
      </Modal.Header>
      <Modal.Body>
        <MediumInput
          placeholder="Categoría"
          label="Nueva categoría"
          required
          maxLength={25}
          minLength={2}
          {...register("tipo")}
          fullWidth
          isError={!!errors.tipo || errorBack !== null}
          errorMessage={
            errors.tipo?.message ||
            errorBack?.errores?.tipo?.join(", ")
          }
        />
        {tiposQuery.data ? (
          <div className="mt-2 space-y-2">
            <small className="text-surface-400">
              Categorías existentes
            </small>
            <div className="flex flex-wrap gap-2">
              {tiposQuery.data.map(
                (tipo: TipoVehiculoType) => (
                  <Chip
                    icon="car"
                    label={tipo.tipo}
                    key={tipo._id}
                    onClick={() => {}}
                    selected={false}
                  />
                ),
              )}
            </div>
          </div>
        ) : (
          <div className="flex w-full items-center justify-center">
            <DynamicIcon
              name="loader-circle"
              size={24}
              className="shrink-0 animate-spin"
            />
          </div>
        )}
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
