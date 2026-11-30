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
          src="/banner.jpg"
          alt="logo"
          className="w-full h-full object-cover"
          draggable={false}
        />
      </section>
      <section className="flex-1">
        <article className=" max-w-md m-auto p-4 w-full flex flex-col space-y-4">
          <div className="mx-auto">
            <img
              src="/favicon.svg"
              alt="logo"
              className="w-56 max-lg:w-48 object-cover"
              draggable={false}
            />
          </div>
          <h3>Iniciar sesión</h3>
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
/*
  const items = [
    {
      title: "Destino",
      content: <h2>Texto</h2>,
    },
    {
      title: "Fechas",
      content: <h2>Texto</h2>,
    },
    {
      title: "Huéspedes",
      content: <h2>Texto</h2>,
    },
  ];
  const breads = [
    {
      label: "Hola",
      href: "/",
      disabled: true,
    },
    {
      label: "Hello",
      href: "/",
      disabled: false,
    },
  ];
  const [show, setShow] = React.useState(false);

  function openModal() {
    setShow(true);
  }

  function closeModal() {
    setShow(false);
  }

  const [showDialog, setShowDialog] = React.useState(false);

  function openDialog() {
    setShowDialog(true);
  }

  function closeDialog() {
    setShowDialog(false);
  }

  const ref = React.useRef<HTMLButtonElement>(null);
  const [dropdownVisible, setDropdownVisible] =
    React.useState(false);

      <Button variant="primary" onClick={openDialog}>Primary</Button>
      <Button variant="secondary" onClick={openModal}>
        Secondary
      </Button>
      <Button
        variant="tertiary"
        onClick={() =>
          toast.custom((t) => (
            <ToastAccion
              t={t}
              title="Nueva órden de trabajo"
              body="Se te asignó una nueva órden de trabajo"
              icono="cheese"
            />
          ))
        }
      >
        Tertiary
      </Button>
      <Button
        variant="cta"
        onClick={() =>
          toast.custom((t) => (
            <ToastUsuario
              t={t}
              username="Juan Alfonso Pérez"
              message="Se te asignó una nueva órden de trabajo"
            />
          ))
        }
      >
        Cta
      </Button>
      <LargeInput
        label="Usuario"
        placeholder="Ingrese su usuario"
        isWaiting={false}
      />
      <CustomSelect
        label="País"
        placeholder="Seleccione un país"
        options={[
          { label: "México", value: "mx" },
          { label: "Estados Unidos", value: "us" },
          { label: "Canadá", value: "ca" },
        ]}
      />
      <CustomCheckBox id="terms" />
      <CustomTextArea placeholder="Ingresa algo" />
      <CustomSwitch />
      <CustomRadioButton />
      <Accordion items={items} />
      <Breadcrumb items={breads} />
      <DropdownParent>
        <button
          className="bg-primary-500 text-white px-4 py-2 rounded-md"
          ref={ref}
          onClick={() =>
            setDropdownVisible(!dropdownVisible)
          }
        >
          Dropdown
        </button>
        <Dropdown
          anchorRef={ref}
          layoutId={""}
          visible={dropdownVisible}
        >
          <button className="bg-primary-500 text-white px-4 py-2 rounded-md">
            Option 1
          </button>
          <button className="bg-primary-500 text-white px-4 py-2 rounded-md">
            Option 2
          </button>
        </Dropdown>
      </DropdownParent>
      <Chip
        icon="cheese"
        label="Hola"
        onClick={function (): void {
          console.log("click");
        }}
        selected={false}
        onDelete={() => console.log("")}
      />
      <Modal
        open={show}
        close={() => closeModal()}
        width={"min(600px, 100%)"}
      >
        <Modal.Header>
          <h2>¿Cambiar estado?</h2>
        </Modal.Header>
        <Modal.Body>
          <p>
            ¿Estás seguro de cambiar el estado de esta
            propiedad? Ten en cuenta que pueden haber
            reservaciones activas.{" "}
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button
            onClick={() => closeModal()}
            variant="tertiary"
          >
            Confirmar
          </Button>
          <Button
            onClick={() => closeModal()}
            variant="tertiary"
          >
            Cancelar
          </Button>
        </Modal.Footer>
      </Modal>
      <Dialog
        open={showDialog}
        close={() => closeDialog()}
        width={"min(600px, 100%)"}
        title="¿Cambiar estado?"
        confrimText="Confirmar"
        cancelText="Cancelar"
        onConfirm={() => closeDialog()}
      >
        <p>
          ¿Estás seguro de cambiar el estado de esta
          propiedad? Ten en cuenta que pueden haber
          reservaciones activas.{" "}
        </p>
      </Dialog>*/
