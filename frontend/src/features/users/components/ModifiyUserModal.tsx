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
import React from "react";
import { Controller } from "react-hook-form";
import { formatPhoneNumber } from "../../../utils/formatPhoneNumber";
import type { UsuarioUpdateForm } from "../schemas/UserZod";
import type { UsuarioType } from "../types/Usuario";
import useUpdateUserForm from "../forms/UpdateUserForm";

type Props = {
  usuario: UsuarioType;
  open: boolean;
  close: () => void;
};

export default function ModifyUsuarioModal({
  usuario,
  open,
  close,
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
    formState: { errors, isValid, isDirty },
  } = useUpdateUserForm(usuario ?? {});

  const mutation = useMutation({
    mutationFn: ({
      nombre,
      apellidoP,
      apellidoM,
      telefono,
    }: UsuarioUpdateForm) =>
      apiProtected.put(`/usuarios/${usuario._id}`, {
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
          queryKey: ["usuarios"],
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

  const onSubmit = (data: UsuarioUpdateForm) => {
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
        <h3>Modificar usuario</h3>
        <p className="mt-1 text-sm text-surface-400">
          Modifica los datos del usuario. Los campos con *
          son obligatorios.
        </p>
      </Modal.Header>
      <Modal.Body>
        <MediumInput
          placeholder="Nombre"
          label="Nombre del usuario"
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
        <div className="flex flex-row max-sm:flex-col min-sm:gap-4 w-full">
          <MediumInput
            placeholder="Apellido paterno"
            label="Apellido paterno del usuario"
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
          <MediumInput
            placeholder="Apellido materno"
            label="Apellido materno del usuario"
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
        </div>
        <Controller
          control={control}
          name="telefono"
          render={({ field }) => (
            <MediumInput
              placeholder="XXX XXX XX XX"
              label="Número de teléfono del usuario"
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
        <span className="text-sm text-surface-300">
          Ultima modificación:{" "}
          {new Date(usuario.updatedAt).toLocaleString(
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
