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
import type { ServicioType } from "../types/Servicio";
import useUpdateServiceForm from "../forms/UpdateServiceForm";
import React from "react";

type Props = {
  servicio: ServicioType;
  open: boolean;
  close: () => void;
};

export default function ModifyServicioModal({
  servicio,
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
    formState: { errors, isValid, isDirty },
  } = useUpdateServiceForm(servicio ?? {});

  const mutation = useMutation({
    mutationFn: ({
      nombre,
      descripcion,
      costo,
    }: ServicioAddForm) =>
      apiProtected.put(`/servicios/${servicio._id}`, {
        nombre,
        descripcion,
        costo,
      }),
    onMutate: () => {
      setErrorBack(null);
    },
    onSuccess: (response) => {
      client
        .invalidateQueries({
          queryKey: ["servicios"],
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
        <h3>Modificar servicio</h3>
        <p className="mt-1 text-sm text-surface-400">
          Modifica los datos del servicio. Los campos con *
          son obligatorios.
        </p>
      </Modal.Header>
      <Modal.Body>
        <div className="flex flex-row max-sm:flex-col min-sm:gap-4 w-full">
          <MediumInput
            placeholder="Nombre"
            label="Nombre del servicio"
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
          isError={
            !!errors.descripcion || errorBack !== null
          }
          errorMessage={
            errors.descripcion?.message ||
            errorBack?.errores?.descripcion?.join(", ")
          }
        />
        <span className="text-sm text-surface-300">
          Ultima modificación:{" "}
          {new Date(servicio.updatedAt).toLocaleString(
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
