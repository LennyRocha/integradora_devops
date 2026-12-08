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
  CustomSelect,
  MediumInput,
} from "../../../ui/Inputs";
import Modal from "../../../ui/Modal";
import MandatoryFieldsSpan from "../../../ui/MandatoryFieldsSpan";
import { formatPhoneNumber } from "../../../utils/formatPhoneNumber";
import { Controller } from "react-hook-form";
import React from "react";
import type { UsuarioAddForm } from "../schemas/UserZod";
import { generateUserPassword } from "../../../utils/generateUserPassword";
import useAddUserForm from "../forms/AddUserForm";
import { Info } from "lucide-react";
import { roles } from "../../../utils/roles";
import ProfilePhotoField from "../ui/ProfilePhotoField";

type Props = {
  open: boolean;
  close: () => void;
  onCreated: (contra: string) => void;
};

export default function NewUsuarioModal({
  open,
  close,
  onCreated,
}: Readonly<Props>) {
  const client = useQueryClient();

  const [errorBack, setErrorBack] =
    React.useState<RespuestaInvalida | null>(null);

  const {
    control,
    watch,
    register,
    handleSubmit,
    reset,
    clearErrors,
    formState: { errors, isValid },
  } = useAddUserForm();

  const watchNombre = watch("nombre");
  const watchApellidoP = watch("apellidoP");

  const password = React.useMemo(() => {
    if (!watchNombre || !watchApellidoP) return "";
    return generateUserPassword(
      watchNombre,
      watchApellidoP,
    );
  }, [watchNombre, watchApellidoP]);

  const mutation = useMutation({
    mutationFn: (fd: FormData) =>
      apiProtected.post("/usuarios", fd),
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
        .invalidateQueries({ queryKey: ["usuarios"] })
        .then(() => {
          toast.success(`!${response.data.message}!`);
          const sentPassword = password;
          reset();
          close();
          if (onCreated) {
            onCreated(sentPassword);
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

  const onSubmit = (data: UsuarioAddForm) => {
    const fd = new FormData();
    clearErrors();
    fd.append("nombre", data.nombre);
    fd.append("apellidoP", data.apellidoP);
    if (data.apellidoM) {
      fd.append("apellidoM", data.apellidoM);
    }
    if (data.telefono) {
      fd.append("telefono", data.telefono);
    }
    fd.append("correo", data.correo);
    fd.append("rol", data.rol);
    if (data.perfilFoto instanceof File) {
      fd.append("file", data.perfilFoto);
    }
    fd.append("contra", password);
    mutation.mutate(fd);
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
        <h3>Nuevo usuario</h3>
        <p className="mt-1 text-sm text-surface-400">
          Agrega un nuevo usuario. Los campos con * son
          obligatorios.
        </p>
      </Modal.Header>
      <Modal.Body>
        <Controller
          name="perfilFoto"
          control={control}
          render={({ field, fieldState }) => (
            <div>
              <ProfilePhotoField
                value={field.value ?? null}
                onChange={field.onChange}
              />

              {fieldState.error && (
                <p className="text-sm text-red-500 mt-1">
                  {fieldState.error.message}
                </p>
              )}
            </div>
          )}
        />
        <div className="flex flex-row max-sm:flex-col min-sm:gap-4 w-full">
          <MediumInput
            placeholder="Nombre"
            label="Nombre del usuario"
            required
            maxLength={75}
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
        </div>
        <div className="flex flex-row max-sm:flex-col min-sm:gap-4 w-full">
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
        </div>
        <div className="flex flex-row max-sm:flex-col min-sm:gap-4 w-full">
          <MediumInput
            label="Correo electrónico"
            placeholder="Ingrese su correo electrónico"
            type="email"
            {...register("correo")}
            maxLength={50}
            isError={!!errors.correo || errorBack !== null}
            errorMessage={
              errors.correo?.message ||
              errorBack?.errores?.correo?.join(", ")
            }
            fullWidth
            required
          />
          <Controller
            control={control}
            name="rol"
            render={({ field }) => (
              <CustomSelect
                label="Rol asignado"
                placeholder="Selecciona un rol"
                required
                options={roles.map((rol) => ({
                  value: rol.value,
                  label: rol.lable,
                }))}
                value={field.value}
                onChange={field.onChange}
                fullWidth
                isError={!!errors.rol || errorBack !== null}
                errorMessage={
                  errors.rol?.message ||
                  errorBack?.errores?.rol?.join(", ")
                }
              />
            )}
          />
        </div>
        <label
          htmlFor="password-info"
          className="text-sm font-medium text-surface-200 text-left"
        >
          Contraseña
        </label>
        <span
          id="password-info"
          className="mb-1.5 block text-sm font-medium text-surface-400 text-left w-full"
        >
          Se generará una contraseña automáticamente para el
          usuario, la cual se mostrará después de crear el
          usuario.
        </span>
        <span className="text-xs text-blue-500 w-full flex flex-row items-center gap-1 justify-start">
          <Info className="inline-block" size={12} /> Se
          recomienda cambiar la contraseña después de
          iniciar sesión por primera vez.
        </span>
        <MandatoryFieldsSpan />
      </Modal.Body>
      <Modal.Footer>
        <Button onClick={onCancel} variant="tertiary">
          Cancelar
        </Button>
        <Button
          onClick={handleSubmit(onSubmit)}
          variant="tertiary"
          disabled={!isValid || password.trim() === ""}
          isWaiting={mutation.status === "pending"}
        >
          Guardar
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
