import React from "react";
import type { ModalProps } from "../../../types/ModalProps";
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
import Button from "../../../ui/Button";
import { MediumInput } from "../../../ui/Inputs";
import LoadingWrapper from "../../../ui/LoadingWrapper";
import Modal from "../../../ui/Modal";
import type { OrdenNotasForm } from "../schemas/NotasZod";
import useOrdenNotasForm from "../forms/OrdenNotasForm";
import { DynamicIcon } from "lucide-react/dynamic";
import MandatoryFieldsSpan from "../../../ui/MandatoryFieldsSpan";

export default function OrdenNotasModal({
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
    setValue,
    handleSubmit,
    reset,
    clearErrors,
    formState: { errors, isValid, isDirty },
  } = useOrdenNotasForm(list);

  const mutation = useMutation({
    mutationFn: ({ notas }: OrdenNotasForm) =>
      apiProtected.patch(`/ordenes/notas/${id}`, {
        notas,
      }),
    onMutate: () => {
      setErrorBack(null);
    },
    onSuccess: (response) => {
      client
        .invalidateQueries({
          queryKey: ["ordenes:mecanico"],
        })
        .catch(console.error);
      client
        .invalidateQueries({
          queryKey: ["orden"],
        })
        .catch(console.error);
      client
        .invalidateQueries({
          queryKey: ["ordenes"],
          exact: true,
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

  React.useEffect(() => {
    if (open) {
      reset({
        notas: list,
      });
    }
  }, [list, open, reset]);

  const onSubmit = (data: OrdenNotasForm) => {
    clearErrors();
    mutation.mutate(data);
  };

  const onCancel = () => {
    reset();
    close();
  };

  const selectedNotas = watch("notas");

  const mecanicosQuery = useQuery({
    queryKey: ["mecanicos"],
    queryFn: () =>
      apiProtected
        .get("/usuarios/mecanicos")
        .then((res) => res.data.data),
  });

  const [currentNota, setCurrentNota] = React.useState("");

  React.useEffect(() => {
    return () => {
      setCurrentNota("");
    };
  }, []);

  return (
    <Modal
      open={open}
      close={onCancel}
      width={"min(600px, 100%)"}
    >
      <Modal.Header>
        <h3>Agregar notas</h3>
        <p className="mt-1 text-sm text-surface-400">
          Agrega notas a la órden. Los campos con * son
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
            Puedes agregar máximo 10 notas para la órden.
          </small>
          <MediumInput
            label="Notas"
            placeholder="Máximo 10 notas"
            maxLength={50}
            icon="sticky-note-plus"
            value={currentNota}
            required
            onChange={(e) => setCurrentNota(e.target.value)}
            onIconPress={() => {
              if (currentNota.trim() !== "") {
                if (selectedNotas.length < 11) {
                  setValue(
                    "notas",
                    [...selectedNotas, currentNota],
                    {
                      shouldDirty: true,
                      shouldValidate: true,
                    },
                  );
                  setCurrentNota("");
                } else {
                  toast.error(
                    "No se pueden agregar más de 10 notas",
                  );
                }
              }
            }}
            isError={!!errors.notas || errorBack !== null}
            errorMessage={
              errors.notas?.message ||
              errorBack?.errores?.notas?.join(", ")
            }
          />
          {selectedNotas.length > 0 && (
            <ul className="list-disc list-inside">
              {selectedNotas.map((nota, index) => (
                <li
                  key={`${nota}-${index}`}
                  className="flex justify-between items-center"
                >
                  <span>{nota}</span>
                  <button
                    type="button"
                    className="text-red-500 hover:text-red-700 ml-2 rounded p-2 transition-colors duration-150 hover:bg-background-800"
                    onClick={() => {
                      setValue(
                        "notas",
                        selectedNotas.filter(
                          (_, i) => i !== index,
                        ),
                        {
                          shouldDirty: true,
                        },
                      );
                    }}
                  >
                    <DynamicIcon name="trash" size={20} />
                  </button>
                </li>
              ))}
            </ul>
          )}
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
