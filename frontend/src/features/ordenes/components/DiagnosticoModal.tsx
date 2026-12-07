import React from "react";
import type { ModalProps } from "../../../types/ModalProps";
import type { DiagnosticoForm } from "../schemas/DiagnosticoZod";
import apiProtected from "../../../api/ApiProtected";
import useDiagnosticoForm from "../forms/DiagnosticoForm";
import {
  useQueryClient,
  useMutation,
} from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  RespuestaInvalida,
  type FallaRed,
} from "../../../errors/FallaRed";
import { DynamicIcon } from "lucide-react/dynamic";
import Button from "../../../ui/Button";
import {
  CustomTextArea,
  MediumInput,
} from "../../../ui/Inputs";
import Modal from "../../../ui/Modal";
import MandatoryFieldsSpan from "../../../ui/MandatoryFieldsSpan";

export default function DiagnosticoModal({
  open,
  close,
  id,
}: Readonly<ModalProps>) {
  const client = useQueryClient();

  const [errorBack, setErrorBack] =
    React.useState<RespuestaInvalida | null>(null);

  const {
    setValue,
    handleSubmit,
    reset,
    clearErrors,
    register,
    formState: { errors, isValid, isDirty },
  } = useDiagnosticoForm();

  const mutation = useMutation({
    mutationFn: ({
      resumen,
      cargoAdicional,
      observaciones,
    }: DiagnosticoForm) =>
      apiProtected.post(
        `/diagnosticos/${id}`,
        {
          resumen,
          cargoAdicional,
          observaciones,
        },
        {
          params: {
            refacciones: true,
          },
        },
      ),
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

  const onSubmit = (data: DiagnosticoForm) => {
    clearErrors();
    mutation.mutate(data);
  };

  const onCancel = () => {
    reset();
    close();
  };

  const [currentNota, setCurrentNota] = React.useState("");
  const [notasList, setNotasList] = React.useState<
    string[]
  >([]);

  React.useEffect(() => {
    return () => {
      setCurrentNota("");
      setNotasList([]);
    };
  }, []);

  return (
    <Modal
      open={open}
      close={onCancel}
      width={"min(600px, 100%)"}
    >
      <Modal.Header>
        <h3>Registrar diagnóstico</h3>
        <p className="mt-1 text-sm text-surface-400">
          Registra el diagnóstico del vehículo. Los campos
          con * son obligatorios.
        </p>
      </Modal.Header>
      <Modal.Body>
        <CustomTextArea
          label="Resumen del diagnóstico"
          placeholder="Descripción breve de la situación del vehículo"
          required
          {...register("resumen")}
          isError={!!errors.resumen || errorBack !== null}
          errorMessage={
            errors.resumen?.message ||
            errorBack?.errores?.resumen?.join(", ")
          }
          maxLength={100}
          rows={3}
        />
        <div className="flex flex-row max-sm:flex-col min-sm:gap-4 w-full">
          <MediumInput
            placeholder="0.00"
            label="Cargo adicional (opcional)"
            type="number"
            min="0"
            step="0.01"
            max="999999.99"
            {...register("cargoAdicional", {
              setValueAs: (value) =>
                value === "" ? undefined : Number(value),
            })}
            fullWidth
            isError={
              !!errors.cargoAdicional || errorBack !== null
            }
            errorMessage={
              errors.cargoAdicional?.message ||
              errorBack?.errores?.cargoAdicional?.join(", ")
            }
          />
          <MediumInput
            label="Observaciones (opcional)"
            placeholder="Máximo 10 observaciones"
            maxLength={50}
            icon="sticky-note-plus"
            fullWidth
            value={currentNota}
            onChange={(e) => setCurrentNota(e.target.value)}
            onIconPress={() => {
              if (currentNota.trim() !== "") {
                if (notasList.length < 10) {
                  setNotasList([...notasList, currentNota]);
                  setValue(
                    "observaciones",
                    [...notasList, currentNota],
                    {
                      shouldDirty: true,
                      shouldValidate: true,
                    },
                  );
                  setCurrentNota("");
                } else {
                  toast.error(
                    "No se pueden agregar más de 10 observaciones",
                  );
                }
              }
            }}
            isError={
              !!errors.observaciones || errorBack !== null
            }
            errorMessage={
              errors.observaciones?.message ||
              errorBack?.errores?.observaciones?.join(", ")
            }
          />
        </div>
        {notasList.length > 0 && (
          <ul className="list-disc list-inside">
            {notasList.map((nota, index) => (
              <li
                key={`${nota}-${index}`}
                className="flex justify-between items-center"
              >
                <span>{nota}</span>
                <button
                  type="button"
                  className="text-red-500 hover:text-red-700 ml-2 rounded p-2 transition-colors duration-150 hover:bg-background-800"
                  onClick={() => {
                    setNotasList(
                      notasList.filter(
                        (_, i) => i !== index,
                      ),
                    );
                    setValue(
                      "observaciones",
                      notasList.filter(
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
