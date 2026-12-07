import Button from "../ui/Button";
import toast from "react-hot-toast";
import { LargeInput } from "../ui/Inputs";
import React from "react";
import CustomLink from "../ui/Link";
import useLoginForm from "../features/auth/forms/LoginForm";
import type { LoginForm } from "../features/auth/schemas/LoginZod";
import { useMutation } from "@tanstack/react-query";
import apiPublic from "../api/ApiPublic";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";
import {
  FallaRed,
  RespuestaInvalida,
} from "../errors/FallaRed";
import MandatoryFieldsSpan from "../ui/MandatoryFieldsSpan";

export default function Login() {
  const {
    user,
    isAuthenticated,
    setAuthToken,
    setAuthRefreshToken,
    setAuthUser,
  } = useAuth();
  const [showPassword, setShowPassword] =
    React.useState(false);

  const [errorBack, setErrorBack] =
    React.useState<RespuestaInvalida | null>(null);

  const {
    register,
    reset,
    handleSubmit,
    clearErrors,
    formState: { errors },
  } = useLoginForm();

  const mutation = useMutation({
    mutationFn: ({ correo, contrasena }: LoginForm) =>
      apiPublic.post("/auth/login", {
        correo,
        contrasena,
      }),
    onSuccess: (response) => {
      const { accessToken, refreshToken, usuarioResponse } =
        response.data.data;

      toast.success("¡Inicio de sesión exitoso!");

      setTimeout(() => {
        reset();
        setAuthToken(accessToken);
        setAuthRefreshToken(refreshToken);
        setAuthUser(usuarioResponse);
      }, 1000);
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

  const onSubmit = (data: LoginForm) => {
    clearErrors();
    mutation.mutate(data);
  };

  if (isAuthenticated && user) {
    const rol = user.rol;
    switch (rol) {
      case "administrador":
        return <Navigate to="/admin" replace />;
      case "recepcionista":
        return <Navigate to="/recepcion" replace />;
      case "mecanico":
        return <Navigate to="/mecanico" replace />;
    }
  }

  return (
    <main className="w-full min-h-screen flex flex-row justify-center items-center">
      <section className="flex-1 h-screen bg-background-50 max-lg:hidden">
        <img
          src="/taller/test/banner.jpg"
          alt="logo"
          className="w-full h-full object-cover"
          draggable={false}
        />
      </section>
      <section className="flex-1">
        <article className=" max-w-md m-auto p-4 w-full flex flex-col space-y-4">
          <div className="mx-auto">
            <img
              src="/taller/test/favicon.svg"
              alt="logo"
              className="w-48 max-lg:w-48 object-cover"
              draggable={false}
            />
          </div>
          <h2>Iniciar sesión</h2>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col space-y-2"
          >
            {" "}
            <LargeInput
              label="Correo electrónico"
              placeholder="Ingrese su correo electrónico"
              type="email"
              {...register("correo")}
              maxLength={50}
              isError={
                !!errors.correo || errorBack !== null
              }
              errorMessage={
                errors.correo?.message ||
                errorBack?.errores?.correo?.join(", ")
              }
              required
            />
            <LargeInput
              label="Contraseña"
              placeholder="Ingrese su contraseña"
              type={showPassword ? "text" : "password"}
              icon={!showPassword ? "eye" : "eye-off"}
              onIconPress={() =>
                setShowPassword(!showPassword)
              }
              {...register("contrasena")}
              maxLength={15}
              isError={
                !!errors.contrasena || errorBack !== null
              }
              errorMessage={
                errors.contrasena?.message ||
                errorBack?.errores?.contrasena?.join(", ")
              }
              required
            />
            <div className="flex items-center justify-start">
              <MandatoryFieldsSpan />
            </div>
            <Button
              size="large"
              variant="cta"
              fullWidth
              type="submit"
              isWaiting={mutation.status === "pending"}
            >
              Iniciar sesión
            </Button>
            {mutation.isError && (
              <p className="text-sm text-red-500">
                {mutation.error.message}
              </p>
            )}
          </form>
          <CustomLink
            to={"/forgot-password"}
            disabled={mutation.isPending}
            classN="mx-auto"
          >
            ¿Olvidaste tu contraseña?
          </CustomLink>
        </article>
      </section>
    </main>
  );
}
