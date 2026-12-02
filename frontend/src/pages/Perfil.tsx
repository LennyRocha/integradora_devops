import { useLocation, useNavigate } from "react-router-dom";
import SectionHeader from "../ui/SectionHeader";
import React from "react";
import { useAuth } from "../context/AuthProvider";
import toast from "react-hot-toast";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import apiProtected from "../api/ApiProtected";
import {
  RespuestaInvalida,
  type FallaRed,
} from "../errors/FallaRed";
import StateView from "../ui/StateView";
import { AutoSkeleton } from "auto-skeleton-react";
import type { UsuarioUpdateForm } from "../features/users/schemas/UserZod";
import { Controller, useForm } from "react-hook-form";
import { formatPhoneNumber } from "../utils/formatPhoneNumber";
import { MediumInput } from "../ui/Inputs";
import useWatchResize from "../hooks/useWatchResize";
import Button from "../ui/Button";
import ProfilePhotoField from "../features/users/ui/ProfilePhotoField";
import UpdatePasswordSection from "../features/users/components/UpdatePasswordSection";
import AnimatedSection from "../ui/AnimatedSection";

export default function Perfil() {
  const isSm = useWatchResize({
    pixeles: 768,
    metrica: "max",
  });
  const navigate = useNavigate();
  const location = useLocation();

  const handleGoBack = async () => {
    const path = location.state?.from || "/";
    await navigate(path);
  };

  const [errorBack, setErrorBack] =
    React.useState<RespuestaInvalida | null>(null);

  const [canEdit, setCanEdit] = React.useState(false);

  const { isAuthenticated, setAuthUser } = useAuth();

  const { data, isLoading, isError, error, refetch } =
    useQuery({
      queryKey: ["perfil"],
      queryFn: ({ signal }) =>
        apiProtected
          .get("/usuarios/profile", { signal })
          .then((res) => res.data.data),
      placeholderData: (previousData) => previousData,
    });

  const client = useQueryClient();

  const mutation = useMutation({
    mutationFn: (fd: FormData) =>
      apiProtected.put("/usuarios/profile", fd),
    onMutate: () => {
      setErrorBack(null);
    },
    onSuccess: (response) => {
      client
        .invalidateQueries({ queryKey: ["usuarios"] })
        .then(() => {
          toast.success(`!${response.data.message}!`);
          reset();
          setAuthUser(response.data.data);
          handleGoBack().catch((error) => {
            console.error(
              "Error al navegar a la página anterior:",
              error,
            );
          });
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

  const {
    setValue,
    control,
    register,
    handleSubmit,
    reset,
    clearErrors,
    formState: { errors, isValid, isDirty },
  } = useForm<UsuarioUpdateForm>({
    defaultValues: {
      nombre: "",
      apellidoP: "",
      apellidoM: "",
      telefono: "",
      perfilFoto: null,
    },
  });

  const onSubmit = (data: UsuarioUpdateForm) => {
    const fd = new FormData();
    clearErrors();
    if (!data.nombre || !data.apellidoP) {
      toast.error(
        "Por favor, complete los campos obligatorios.",
      );
      return;
    }
    fd.append("nombre", data.nombre);
    fd.append("apellidoP", data.apellidoP);
    if (data.apellidoM) {
      fd.append("apellidoM", data.apellidoM);
    }
    if (data.telefono) {
      fd.append("telefono", data.telefono);
    }
    if (data.perfilFoto instanceof File) {
      fd.append("file", data.perfilFoto);
    }
    mutation.mutate(fd);
  };

  React.useEffect(() => {
    if (!data) return;

    reset({
      nombre: data.nombre ?? "",
      apellidoP: data.apellidoP ?? "",
      apellidoM: data.apellidoM ?? "",
      telefono: data.telefono ?? "",
      perfilFoto: null,
    });
  }, [data, reset]);

  React.useEffect(() => {
    if (!isAuthenticated) {
      toast("¡Por favor inicia sesión!", {
        icon: "🔒",
      });
      client
        .cancelQueries({ queryKey: ["perfil"] })
        .catch((error) => {
          console.error(
            "Error al cancelar la consulta de perfil:",
            error,
          );
        });
      void Promise.resolve(
        navigate("/", { replace: true }),
      ).catch((error) => {
        console.error(
          "Error al navegar a la página de inicio:",
          error,
        );
      });
    }
  }, [client, isAuthenticated, navigate]);
  if (isError)
    return (
      <StateView
        error={error as FallaRed}
        retryFunction={refetch}
      />
    );
  return (
    <AutoSkeleton
      loading={isLoading && !data}
      config={{
        baseColor: "#3b414a",
        borderRadius: 4,
        minTextHeight: 12,
        maxDepth: 10,
      }}
    >
      <main
        className="min-h-screen w-full max-w-7xl p-4 mx-auto"
        aria-label="Panel de perfil de usuario"
      >
        <SectionHeader
          title="Mi perfil"
          subtitle="Administra tu información personal"
          breads={[
            {
              label: "Taller",
              href: "/",
              readonly: true,
            },
            {
              label: "Perfil de usuario",
              href: "/perfil",
            },
          ]}
          secondButtonProps={{
            text: "Volver",
            icon: "arrow-left",
            onClick: handleGoBack,
          }}
          mainButtonProps={{
            text: canEdit ? "Cancelar" : "Editar",
            icon: "edit",
            onClick: () => setCanEdit((prev) => !prev),
          }}
        />
        <AnimatedSection className="flex flex-row gap-4 w-full max-md:flex-col mt-4">
          <article className="flex flex-col gap-2 items-center justify-center max-md:w-full">
            <Controller
              name="perfilFoto"
              control={control}
              render={({ field, fieldState }) => (
                <div>
                  <ProfilePhotoField
                    value={field.value ?? null}
                    currentImage={data?.perfilFoto?.url}
                    onChange={(file) => {
                      setValue("perfilFoto", file, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                    }}
                    from="edit"
                  />

                  {(fieldState.error ||
                    errorBack !== null) && (
                    <p className="text-sm text-red-500 mt-1">
                      {fieldState.error?.message ||
                        errorBack?.errores?.perfilFoto?.join(
                          ", ",
                        )}
                    </p>
                  )}
                </div>
              )}
            />
          </article>
          <article className="flex flex-col gap-2 items-start justify-start flex-1">
            <h4>Información personal</h4>
            {data && (
              <span className="text-sm text-surface-400 w-full block text-left">
                Ultima modificación:{" "}
                {new Date(data.updatedAt).toLocaleString(
                  "es-MX",
                )}
              </span>
            )}
            <div className="flex flex-row max-md:flex-col min-sm:gap-4 w-full mt-2">
              <MediumInput
                placeholder="Nombre"
                label="Nombre del cliente"
                maxLength={50}
                {...register("nombre")}
                fullWidth
                isError={
                  !!errors.nombre || errorBack !== null
                }
                errorMessage={
                  errors.nombre?.message ||
                  errorBack?.errores?.nombre?.join(", ")
                }
                readOnly={!canEdit}
              />
              <MediumInput
                placeholder="Apellido paterno"
                label="Apellido paterno del cliente"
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
                readOnly={!canEdit}
              />{" "}
            </div>
            <div className="flex flex-row max-md:flex-col min-sm:gap-4 w-full">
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
                readOnly={!canEdit}
              />

              <Controller
                control={control}
                name="telefono"
                render={({ field }) => (
                  <MediumInput
                    placeholder="XXX XXX XX XX"
                    label="Número de teléfono del cliente"
                    type="tel"
                    maxLength={13}
                    value={formatPhoneNumber(
                      field.value ?? "",
                    )}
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
                      !!errors.telefono ||
                      errorBack !== null
                    }
                    errorMessage={
                      errors.telefono?.message ||
                      errorBack?.errores?.telefono?.join(
                        ", ",
                      )
                    }
                    readOnly={!canEdit}
                  />
                )}
              />
            </div>
            <div className="flex w-full min-sm:justify-end max-sm:justify-center items-center mb-4">
              <Button
                fullWidth={isSm}
                disabled={!isDirty || !canEdit || !isValid}
                onClick={handleSubmit(onSubmit)}
                isWaiting={mutation.status === "pending"}
              >
                Guardar
              </Button>
            </div>
          </article>
        </AnimatedSection>
        <UpdatePasswordSection />
      </main>
    </AutoSkeleton>
  );
}
