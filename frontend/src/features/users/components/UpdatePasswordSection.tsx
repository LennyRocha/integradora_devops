import { useMutation } from "@tanstack/react-query";
import React from "react";
import toast from "react-hot-toast";
import {
  RespuestaInvalida,
  type FallaRed,
} from "../../../errors/FallaRed";
import useUpdatePasswordForm from "../forms/ChangePasswordForm";
import type { PasswordForm } from "../schemas/PasswordZod";
import Button from "../../../ui/Button";
import useWatchResize from "../../../hooks/useWatchResize";
import { MediumInput } from "../../../ui/Inputs";
import apiProtected from "../../../api/ApiProtected";
import AnimatedSection from "../../../ui/AnimatedSection";

export default function UpdatePasswordSection() {
  const isSm = useWatchResize({
    pixeles: 768,
    metrica: "max",
  });
  const [showPassword1, setShowPassword1] =
    React.useState(false);
  const [showPassword2, setShowPassword2] =
    React.useState(false);
  const [showPassword3, setShowPassword3] =
    React.useState(false);

  const [errorBack, setErrorBack] =
    React.useState<RespuestaInvalida | null>(null);

  const {
    register,
    reset,
    handleSubmit,
    clearErrors,
    formState: { errors, isValid },
  } = useUpdatePasswordForm();

  const mutation = useMutation({
    mutationFn: ({
      contraVieja,
      contraNueva,
    }: PasswordForm) =>
      apiProtected.patch("/usuarios/password", {
        contraVieja,
        contraNueva,
      }),
    onSuccess: () => {
      toast.success("¡Contraseña actualizada con éxito!");
      reset();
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

  const onSubmit = (data: PasswordForm) => {
    clearErrors();
    mutation.mutate(data);
  };

  return (
    <AnimatedSection
      delay={0.5}
      className="flex flex-col gap-2 w-full justify-center items-start"
    >
      <h4>Seguridad</h4>
      <span className="text-sm text-surface-400 w-full block text-left">
        Actualizar contraseña
      </span>
      <div className="flex flex-row max-sm:flex-col min-sm:gap-4 w-full">
        <MediumInput
          placeholder="Contraseña actual"
          label="Contraseña actual"
          maxLength={15}
          type={showPassword1 ? "text" : "password"}
          icon={!showPassword1 ? "eye" : "eye-off"}
          onIconPress={() =>
            setShowPassword1((prev) => !prev)
          }
          {...register("contraVieja")}
          isError={
            !!errors.contraVieja || errorBack !== null
          }
          errorMessage={
            errors.contraVieja?.message ||
            errorBack?.errores?.contraVieja?.join(", ")
          }
          required
          fullWidth
        />
        <MediumInput
          placeholder="Nueva contraseña"
          label="Nueva contraseña"
          type={showPassword3 ? "text" : "password"}
          icon={!showPassword3 ? "eye" : "eye-off"}
          onIconPress={() =>
            setShowPassword3((prev) => !prev)
          }
          maxLength={15}
          {...register("contraNueva")}
          isError={
            !!errors.contraNueva || errorBack !== null
          }
          errorMessage={
            errors.contraNueva?.message ||
            errorBack?.errores?.contraNueva?.join(", ")
          }
          required
          fullWidth
        />
        <MediumInput
          placeholder="Confirmar contraseña"
          label="Confirmar contraseña"
          maxLength={15}
          type={showPassword2 ? "text" : "password"}
          icon={!showPassword2 ? "eye" : "eye-off"}
          onIconPress={() =>
            setShowPassword2((prev) => !prev)
          }
          {...register("contraConfirmada")}
          isError={!!errors.contraConfirmada}
          errorMessage={errors.contraConfirmada?.message}
          required
          fullWidth
        />
      </div>
      <div className="flex w-full min-sm:justify-end max-sm:justify-center items-center">
        <Button
          fullWidth={isSm}
          isWaiting={mutation.status === "pending"}
          onClick={handleSubmit(onSubmit)}
          disabled={!isValid}
        >
          Actualizar
        </Button>
      </div>
    </AnimatedSection>
  );
}
