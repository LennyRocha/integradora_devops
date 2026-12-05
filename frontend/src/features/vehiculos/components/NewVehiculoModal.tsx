import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Controller } from "react-hook-form";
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
import useAddVehicleForm from "../forms/AddVehicleForm";
import type { VehiculoAddForm } from "../schemas/VehiculoZod";
import type { TipoVehiculoType } from "../types/TipoVehiculo";
import { DynamicIcon } from "lucide-react/dynamic";
import type { VehiculoType } from "../types/Vehiculo";
import React from "react";

type Props = {
  open: boolean;
  close: () => void;
  onCreated?: (vehiculo: VehiculoType) => void;
};

export default function NewVehiculoModal({
  open,
  close,
  onCreated,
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
  } = useAddVehicleForm();

  const mutation = useMutation({
    mutationFn: ({
      marca,
      modelo,
      ano,
      tipo,
    }: VehiculoAddForm) =>
      apiProtected.post("/vehiculos", {
        marca,
        modelo,
        ano,
        tipo,
      }),
    onMutate: () => {
      setErrorBack(null);
    },
    onSuccess: (response) => {
      client
        .invalidateQueries({ queryKey: ["tiposVehiculos"] })
        .catch(console.error);
      client
        .invalidateQueries({ queryKey: ["vehiculos"] })
        .then(() => {
          toast.success(`!${response.data.message}!`);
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

  const tiposQuery = useQuery({
    queryKey: ["tiposVehiculos"],
    queryFn: () =>
      apiProtected
        .get("/tipos-vehiculos")
        .then((response) => response.data.data),
    placeholderData: (previousData) => previousData,
  });

  const onSubmit = (data: VehiculoAddForm) => {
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
        <h3>Nuevo vehículo</h3>
        <p className="mt-1 text-sm text-surface-400">
          Agrega un nuevo vehículo. Los campos con * son
          obligatorios.
        </p>
      </Modal.Header>
      <Modal.Body>
        <div className="flex flex-row max-sm:flex-col min-sm:gap-4 w-full">
          <MediumInput
            placeholder="Marca"
            label="Marca del vehículo"
            required
            maxLength={25}
            minLength={2}
            {...register("marca")}
            fullWidth
            isError={!!errors.marca || errorBack !== null}
            errorMessage={
              errors.marca?.message ||
              errorBack?.errores?.marca?.join(", ")
            }
          />
          <MediumInput
            placeholder="Modelo"
            label="Modelo del vehículo"
            required
            maxLength={25}
            minLength={2}
            {...register("modelo")}
            fullWidth
            isError={!!errors.modelo || errorBack !== null}
            errorMessage={
              errors.modelo?.message ||
              errorBack?.errores?.modelo?.join(", ")
            }
          />
        </div>
        <div className="flex flex-row max-sm:flex-col min-sm:gap-4 w-full">
          <MediumInput
            placeholder="Año"
            label="Año del vehículo"
            required
            type="number"
            min="1950"
            max={new Date().getFullYear()}
            {...register("ano", {
              valueAsNumber: true,
            })}
            fullWidth
            isError={!!errors.ano || errorBack !== null}
            errorMessage={
              errors.ano?.message ||
              errorBack?.errores?.ano?.join(", ")
            }
          />
          {tiposQuery.data ? (
            <Controller
              control={control}
              name="tipo"
              render={({ field }) => (
                <CustomSelect
                  label="Tipo de vehículo"
                  placeholder="Selecciona un tipo"
                  required
                  options={tiposQuery.data.map(
                    (tipo: TipoVehiculoType) => ({
                      value: tipo._id,
                      label: tipo.tipo,
                    }),
                  )}
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  isError={
                    !!errors.tipo || errorBack !== null
                  }
                  errorMessage={
                    errors.tipo?.message ||
                    errorBack?.errores?.tipo?.join(", ")
                  }
                />
              )}
            />
          ) : (
            <div className="flex w-full items-center justify-center">
              <DynamicIcon
                name="loader-circle"
                size={24}
                className="shrink-0 animate-spin"
              />
            </div>
          )}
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
