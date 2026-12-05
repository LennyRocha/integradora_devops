import React from "react";
import type { ModalProps } from "../../../types/ModalProps";
import type { OrdenMecanicosForm } from "../schemas/MecanicosZod";
import {
  useQueryClient,
  useMutation,
  useQuery,
} from "@tanstack/react-query";
import toast from "react-hot-toast";
import apiProtected from "../../../api/ApiProtected";
import {
  RespuestaInvalida,
  type FallaRed,
} from "../../../errors/FallaRed";
import useOrdenMecanicoForm from "../forms/OrdenMecanicoForm";
import { Controller } from "react-hook-form";
import Button from "../../../ui/Button";
import { CustomSelect } from "../../../ui/Inputs";
import Modal from "../../../ui/Modal";
import type { Mecanico } from "../../users/types/Mecanico";
import Chip from "../../../ui/Chip";
import LoadingWrapper from "../../../ui/LoadingWrapper";
import MandatoryFieldsSpan from "../../../ui/MandatoryFieldsSpan";

export default function OrdenMecanicosModal({
  open,
  close,
  id,
  list,
}: Readonly<ModalProps & { list: string[] }>) {
  const client = useQueryClient();

  const [errorBack, setErrorBack] =
    React.useState<RespuestaInvalida | null>(null);

  const {
    watch,
    control,
    setValue,
    handleSubmit,
    reset,
    clearErrors,
    formState: { errors, isValid, isDirty },
  } = useOrdenMecanicoForm(list);

  const mutation = useMutation({
    mutationFn: ({ mecanicos }: OrdenMecanicosForm) =>
      apiProtected.patch(`/ordenes/asignar/${id}`, {
        mecanicos,
      }),
    onMutate: () => {
      setErrorBack(null);
    },
    onSuccess: async (response) => {
      await Promise.all([
        client.invalidateQueries({
          queryKey: ["ordenes:mecanico"],
        }),
        client.invalidateQueries({
          queryKey: ["orden"],
        }),
        client.invalidateQueries({
          queryKey: ["ordenes"],
        }),
        client.invalidateQueries({
          queryKey: ["mecanicos"],
        }),
      ]);

      close();
      reset();
      toast.success(`!${response.data.message}!`);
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

  React.useEffect(() => {
    if (open) {
      reset({
        mecanicos: list,
      });
    }
  }, [list, open, reset]);

  const onSubmit = (data: OrdenMecanicosForm) => {
    clearErrors();
    mutation.mutate(data);
  };

  const onCancel = () => {
    reset();
    close();
  };

  const selectedMecanicos = watch("mecanicos");

  const mecanicosQuery = useQuery({
    queryKey: ["mecanicos"],
    queryFn: () =>
      apiProtected
        .get("/usuarios/mecanicos")
        .then((res) => res.data.data),
  });

  return (
    <Modal
      open={open}
      close={onCancel}
      width={"min(600px, 100%)"}
    >
      <Modal.Header>
        <h3>Asignar mecánicos</h3>
        <p className="mt-1 text-sm text-surface-400">
          Asigna mecánicos a la órden. Los campos con * son
          obligatorios.
        </p>
      </Modal.Header>
      <Modal.Body>
        <LoadingWrapper
          loading={
            mecanicosQuery.isFetching &&
            !mecanicosQuery.data
          }
        >
          <small className="mb-2 text-surface-400">
            Selecciona máximo 5 mecánicos para la órden.
          </small>
          <Controller
            control={control}
            name="mecanicos"
            render={({ field }) => (
              <CustomSelect
                label="Mecánicos"
                placeholder="Selecciona uno o más mecánicos"
                required
                options={mecanicosQuery.data
                  .filter(
                    (mecanico: Mecanico) =>
                      !selectedMecanicos.includes(
                        mecanico._id,
                      ),
                  )
                  .map((mecanico: Mecanico) => ({
                    value: mecanico._id,
                    label: `${mecanico.nombre} ${mecanico.apellidoP}`,
                  }))}
                onChange={(value) => {
                  if (selectedMecanicos.length < 6) {
                    const newList = Array.isArray(value)
                      ? value
                      : [...selectedMecanicos, value];
                    field.onChange(newList);
                  } else {
                    toast.error(
                      "No se pueden asignar más de 5 mecánicos",
                    );
                  }
                }}
                fullWidth
                isError={
                  !!errors.mecanicos || errorBack !== null
                }
                errorMessage={
                  errors.mecanicos?.message ||
                  errorBack?.errores?.mecanicos?.join(", ")
                }
              />
            )}
          />
          <div className="flex flex-row gap-4 w-full flex-wrap mt-2">
            {selectedMecanicos.length !== 0 &&
              selectedMecanicos.map((mecanicoId) => {
                const mecanico = mecanicosQuery.data?.find(
                  (m: Mecanico) => m._id === mecanicoId,
                );
                return mecanico ? (
                  <Chip
                    key={mecanico._id}
                    onDelete={() => {
                      if (selectedMecanicos.length === 1) {
                        return toast.error(
                          "Debe haber al menos un mecánico asignado",
                        );
                      }
                      setValue(
                        "mecanicos",
                        selectedMecanicos.filter(
                          (id) => id !== mecanico._id,
                        ),
                        {
                          shouldDirty: true,
                        },
                      );
                    }}
                    icon="user"
                    label={mecanico.nombreCompleto}
                    onClick={() => {}}
                    selected={false}
                  />
                ) : null;
              })}
          </div>
          <div className="flex w-full justify-start items-center">
            <MandatoryFieldsSpan />
          </div>
        </LoadingWrapper>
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
          Guardar
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
