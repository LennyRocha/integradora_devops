import useAddServiceForm from "../forms/AddServiceForm";
import type { ServicioAddForm } from "../schemas/ServicioZod";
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
import {
  CustomTextArea,
  MediumInput,
} from "../../../ui/Inputs";
import Modal from "../../../ui/Modal";
import MandatoryFieldsSpan from "../../../ui/MandatoryFieldsSpan";
import React from "react";

type Props = {
  open: boolean;
  close: () => void;
};

export default function NewServicioModal({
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
  } = useAddServiceForm();

  const mutation = useMutation({
    mutationFn: ({
      nombre,
      descripcion,
      costo,
    }: ServicioAddForm) =>
      apiProtected.post("/servicios", {
        nombre,
        descripcion,
        costo,
      }),
    onMutate: () => {
      setErrorBack(null);
    },
    onSuccess: (response) => {
      client
        .invalidateQueries({ queryKey: ["servicios"] })
        .then(() => {
          toast.success(`!${response.data.message}!`);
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

  const onSubmit = (data: ServicioAddForm) => {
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
        <h3>Nuevo servicio</h3>
        <p className="mt-1 text-sm text-surface-400">
          Agrega un nuevo servicio. Los campos con * son
          obligatorios.
        </p>
      </Modal.Header>
      <Modal.Body>
        <div className="flex flex-row max-sm:flex-col min-sm:gap-4 w-full">
          <MediumInput
            placeholder="Nombre"
            label="Nombre del servicio"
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
            placeholder="Costo"
            label="Costo del servicio"
            required
            type="number"
            min="0"
            step="0.01"
            {...register("costo", {
              valueAsNumber: true,
            })}
            fullWidth
            isError={!!errors.costo || errorBack !== null}
            errorMessage={
              errors.costo?.message ||
              errorBack?.errores?.costo?.join(", ")
            }
          />
        </div>
        <CustomTextArea
          placeholder="Descripción"
          label="Descripción del servicio"
          required
          maxLength={100}
          {...register("descripcion")}
          fullWidth
          isError={!!errors.descripcion}
          errorMessage={errors.descripcion?.message}
        />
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
