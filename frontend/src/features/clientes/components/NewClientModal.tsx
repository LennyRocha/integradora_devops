import {
  useMutation,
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
import type { ClienteType } from "../types/Cliente";
import useAddClientForm from "../forms/AddClientForm";
import type { ClienteAddForm } from "../schemas/ClienteZod";
import { formatPhoneNumber } from "../../../utils/formatPhoneNumber";
import { Controller } from "react-hook-form";
import React from "react";

type Props = {
  open: boolean;
  close: () => void;
  onCreated?: (cliente: ClienteType) => void;
};

export default function NewClienteModal({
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
  } = useAddClientForm();

  const mutation = useMutation({
    mutationFn: ({
      nombre,
      apellidoP,
      apellidoM,
      telefono,
    }: ClienteAddForm) =>
      apiProtected.post("/clientes", {
        nombre,
        apellidoP,
        apellidoM,
        telefono,
      }),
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
          queryKey: ["dashboard"],
        })
        .catch(console.error);
      client
        .invalidateQueries({ queryKey: ["clientes"] })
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
      console.error(error);
      if (error instanceof RespuestaInvalida) {
        setErrorBack(error);
      }
      toast.error(
        error.message ??
          "Ocurrió un error al procesar la solicitud. Por favor, intenta de nuevo.",
      );
    },
  });

  const onSubmit = (data: ClienteAddForm) => {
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
          Agrega un nuevo cliente. Los campos con * son
          obligatorios.
        </p>
      </Modal.Header>
      <Modal.Body>
        <div className="flex flex-row max-sm:flex-col min-sm:gap-4 w-full">
          <MediumInput
            placeholder="Nombre"
            label="Nombre del cliente"
            required
            maxLength={50}
            {...register("nombre")}
            fullWidth
            isError={!!errors.nombre || errorBack !== null}
            errorMessage={
              errors.nombre?.message ||
              errorBack?.errores?.nombre?.join(", ")
            }
          />
          <MediumInput
            placeholder="Apellido paterno"
            label="Apellido paterno del cliente"
            required
            maxLength={75}
            {...register("apellidoP")}
            fullWidth
            isError={
              !!errors.apellidoP || errorBack !== null
            }
            errorMessage={
              errors.apellidoP?.message ||
              errorBack?.errores?.apellidoP?.join(", ")
            }
          />
        </div>
        <div className="flex flex-row max-sm:flex-col min-sm:gap-4 w-full">
          <MediumInput
            placeholder="Apellido materno"
            label="Apellido materno del cliente"
            maxLength={75}
            {...register("apellidoM")}
            fullWidth
            isError={
              !!errors.apellidoM || errorBack !== null
            }
            errorMessage={
              errors.apellidoM?.message ||
              errorBack?.errores?.apellidoM?.join(", ")
            }
          />
          <Controller
            control={control}
            name="telefono"
            render={({ field }) => (
              <MediumInput
                placeholder="XXX XXX XX XX"
                label="Número de teléfono del cliente"
                required
                type="tel"
                maxLength={13}
                value={formatPhoneNumber(field.value ?? "")}
                onChange={(e) =>
                  field.onChange(
                    e.target.value
                      .replace(/\D/g, "")
                      .slice(0, 10),
                  )
                }
                onBlur={field.onBlur}
                fullWidth
                isError={
                  !!errors.telefono || errorBack !== null
                }
                errorMessage={
                  errors.telefono?.message ||
                  errorBack?.errores?.telefono?.join(", ")
                }
              />
            )}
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
