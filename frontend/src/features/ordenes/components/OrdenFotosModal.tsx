/* eslint-disable react-hooks/set-state-in-effect */
import React from "react";
import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { ImagePlus, Trash2, X, Images } from "lucide-react";
import { useDropzone } from "react-dropzone";
import toast from "react-hot-toast";
import type { ModalProps } from "../../../types/ModalProps";
import type { FotoExpediente } from "../types/FotoExpediente";
import FotoTipo from "../types/FotoTipo";
import apiProtected from "../../../api/ApiProtected";
import {
  RespuestaInvalida,
  type FallaRed,
} from "../../../errors/FallaRed";
import Button from "../../../ui/Button";
import Modal from "../../../ui/Modal";

type Props = ModalProps & {
  list: FotoExpediente[];
};

const MAX_FOTOS = 4;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const tiposFoto: { value: FotoTipo; label: string }[] = [
  { value: FotoTipo.RECEPCION, label: "Recepción" },
  { value: FotoTipo.DIAGNOSTICO, label: "Diagnóstico" },
  { value: FotoTipo.REPARACION, label: "Reparación" },
  { value: FotoTipo.ENTREGA, label: "Entrega" },
];

const formatFileSize = (bytes: number) => {
  if (bytes < 1024 * 1024)
    return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export default function OrdenFotosModal({
  open,
  close,
  id,
  list,
}: Readonly<Props>) {
  const client = useQueryClient();
  const [files, setFiles] = React.useState<File[]>([]);
  const [tipo, setTipo] = React.useState<FotoTipo>(
    FotoTipo.RECEPCION,
  );
  const [previews, setPreviews] = React.useState<string[]>(
    [],
  );
  const [errorBack, setErrorBack] =
    React.useState<RespuestaInvalida | null>(null);

  const fotos = list ?? [];
  const remainingSlots = Math.max(
    0,
    MAX_FOTOS - fotos.length,
  );
  const availableSlots = Math.max(
    0,
    remainingSlots - files.length,
  );

  React.useEffect(() => {
    const urls = files.map((file) =>
      URL.createObjectURL(file),
    );
    setPreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [files]);

  React.useEffect(() => {
    if (!open) return;
    setFiles([]);
    setTipo(FotoTipo.RECEPCION);
    setErrorBack(null);
  }, [open, id]);

  const uploadMutation = useMutation({
    mutationFn: (formData: FormData) =>
      apiProtected.patch(`/ordenes/fotos/${id}`, formData),
    onMutate: () => setErrorBack(null),
    onSuccess: async (response) => {
      await client.invalidateQueries({
        queryKey: ["ordenes"],
      });
      await client.invalidateQueries({
        queryKey: ["orden"],
      });
      await client.invalidateQueries({
        queryKey: ["ordenes:mecanico"],
      });
      toast.success(
        response.data.message ??
          "Fotos agregadas correctamente.",
      );
      setFiles([]);
      close();
    },
    onError: (error: FallaRed) => {
      if (error instanceof RespuestaInvalida)
        setErrorBack(error);
      toast.error(
        error.message ??
          "No fue posible subir las fotografías.",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (index: number) =>
      apiProtected.delete(`/ordenes/foto/${id}`, {
        data: { index },
      }),
    onMutate: () => setErrorBack(null),
    onSuccess: async (response) => {
      await client.invalidateQueries({
        queryKey: ["ordenes"],
      });
      toast.success(
        response.data.message ??
          "Fotografía eliminada correctamente.",
      );
    },
    onError: (error: FallaRed) => {
      if (error instanceof RespuestaInvalida)
        setErrorBack(error);
      toast.error(
        error.message ??
          "No fue posible eliminar la fotografía.",
      );
    },
  });

  const isBusy =
    uploadMutation.isPending || deleteMutation.isPending;

  const onDrop = (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;
    setFiles((current) =>
      [...current, ...acceptedFiles].slice(
        0,
        remainingSlots,
      ),
    );
    setErrorBack(null);
  };

  const onDropRejected = () => {
    toast.error(
      `Verifica los archivos: solo se aceptan imágenes JPG, PNG o GIF de máximo 5 MB y hasta ${availableSlots} archivo(s) adicional(es).`,
    );
  };

  const {
    getRootProps,
    getInputProps,
    isDragActive,
    open: openFilePicker,
  } = useDropzone({
    onDrop,
    onDropRejected,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/gif": [".gif"],
    },
    maxSize: MAX_FILE_SIZE,
    maxFiles: availableSlots,
    multiple: true,
    disabled: !open || availableSlots === 0 || isBusy,
  });

  const removePendingFile = (index: number) => {
    setFiles((current) =>
      current.filter((_, fileIndex) => fileIndex !== index),
    );
  };

  const handleCancel = () => {
    if (isBusy) return;
    setFiles([]);
    setErrorBack(null);
    close();
  };

  const handleUpload = () => {
    if (files.length === 0) {
      toast.error("Selecciona al menos una fotografía.");
      return;
    }

    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    formData.append("tipo", tipo);
    uploadMutation.mutate(formData);
  };

  return (
    <Modal
      open={open}
      close={handleCancel}
      width="min(850px, 100%)"
      height="min(800px, calc(100dvh - 2rem))"
    >
      <Modal.Header>
        <div>
          <h3 className="text-lg font-semibold">
            Fotografías de la orden
          </h3>
          <p className="mt-1 text-sm text-surface-400">
            Administra el expediente fotográfico de esta
            orden.
          </p>
        </div>
      </Modal.Header>

      <Modal.Body>
        <p className="mt-2 text-xs font-medium text-surface-400">
          {fotos.length + files.length} de {MAX_FOTOS}{" "}
          fotografías
          {remainingSlots === 0 && " · Límite alcanzado"}
        </p>
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h4 className="font-semibold">
              Fotos registradas
            </h4>
            <span className="text-xs text-surface-400">
              {fotos.length}/{MAX_FOTOS}
            </span>
          </div>

          {fotos.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {fotos.map((foto, index) => (
                <article
                  key={`${foto.imagen.publicId}-${index}`}
                  className="group relative overflow-hidden rounded-lg border border-surface-700 bg-background-950"
                >
                  <img
                    src={foto.imagen.url}
                    alt={`Fotografía de ${foto.tipo}`}
                    className="aspect-4/3 w-full object-cover"
                  />
                  <div className="flex items-center justify-between gap-2 p-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold">
                        {tiposFoto.find(
                          (item) =>
                            item.value === foto.tipo,
                        )?.label ?? foto.tipo}
                      </p>
                      <p className="text-[11px] text-surface-400">
                        {new Date(
                          foto.fecha,
                        ).toLocaleDateString("es-MX")}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        deleteMutation.mutate(index)
                      }
                      disabled={isBusy}
                      aria-label={`Eliminar fotografía ${index + 1}`}
                      title="Eliminar fotografía"
                      className="shrink-0 rounded-md p-2 text-surface-400 transition-colors hover:bg-primary-600/15 hover:text-primary-400 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-surface-700 p-6 text-center">
              <Images
                size={28}
                className="mx-auto text-surface-500"
              />
              <p className="mt-2 text-sm text-surface-300">
                Esta orden todavía no tiene fotografías.
              </p>
            </div>
          )}
        </section>

        <div className="my-6 border-t border-surface-700" />

        <section className="space-y-3">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <h4 className="font-semibold">
              Agregar fotografías
            </h4>
            <span className="text-xs text-surface-400">
              JPG, PNG o GIF · Máximo 5 MB por archivo
            </span>
          </div>

          <label
            htmlFor="foto-tipo"
            className="block text-sm font-medium text-surface-300"
          >
            Tipo de fotografía
          </label>
          <select
            id="foto-tipo"
            value={tipo}
            onChange={(event) =>
              setTipo(event.target.value as FotoTipo)
            }
            disabled={isBusy}
            className="w-full rounded-md border border-surface-700 bg-background-950 px-3 py-2.5 text-sm text-surface-100 outline-none focus:border-primary-500 disabled:opacity-60"
          >
            {tiposFoto.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-surface-400">
            El tipo seleccionado se aplicará a todas las
            fotografías de esta carga.
          </p>

          {availableSlots > 0 ? (
            <div
              {...getRootProps()}
              className={`flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-5 text-center transition-colors ${
                isDragActive
                  ? "border-primary-500 bg-primary-500/10"
                  : "border-surface-600 bg-background-950 hover:border-surface-400"
              }`}
            >
              <input {...getInputProps()} />
              <ImagePlus
                size={30}
                className={
                  isDragActive
                    ? "text-primary-400"
                    : "text-surface-400"
                }
              />
              <p className="mt-2 text-sm font-medium">
                {isDragActive
                  ? "Suelta las imágenes aquí"
                  : "Arrastra tus imágenes aquí"}
              </p>
              <p className="mt-1 text-xs text-surface-400">
                o selecciona archivos desde tu dispositivo
              </p>
              <Button
                type="button"
                size="small"
                variant="secondary"
                extraClassName="mt-3"
                onClick={(event) => {
                  event.stopPropagation();
                  openFilePicker();
                }}
              >
                Seleccionar imágenes
              </Button>
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-surface-700 p-4 text-center text-sm text-surface-400">
              Ya se alcanzó el máximo de {MAX_FOTOS}{" "}
              fotografías para esta orden.
            </p>
          )}

          {files.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h5 className="text-sm font-semibold">
                  Nuevas fotografías
                </h5>
                <span className="text-xs text-surface-400">
                  {files.length} seleccionada(s)
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {files.map((file, index) => (
                  <article
                    key={`${file.name}-${file.lastModified}-${index}`}
                    className="relative overflow-hidden rounded-lg border border-surface-700 bg-background-950"
                  >
                    <img
                      src={previews[index]}
                      alt={`Vista previa de ${file.name}`}
                      className="aspect-4/3 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        removePendingFile(index)
                      }
                      disabled={isBusy}
                      aria-label={`Quitar ${file.name}`}
                      title="Quitar imagen"
                      className="absolute right-2 top-2 rounded-full bg-background-950/90 p-1.5 text-surface-200 hover:bg-primary-600 hover:text-white disabled:opacity-50"
                    >
                      <X size={15} />
                    </button>
                    <div className="p-2">
                      <p className="truncate text-xs font-medium">
                        {file.name}
                      </p>
                      <p className="text-[11px] text-surface-400">
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>

        {errorBack && (
          <p
            role="alert"
            className="mt-4 text-sm text-primary-400"
          >
            {errorBack.message}
          </p>
        )}
      </Modal.Body>

      <Modal.Footer>
        <Button
          onClick={handleCancel}
          variant="tertiary"
          disabled={isBusy}
        >
          Cancelar
        </Button>
        <Button
          onClick={handleUpload}
          variant="tertiary"
          disabled={files.length === 0 || isBusy}
          isWaiting={uploadMutation.isPending}
        >
          Subir{" "}
          {files.length > 0
            ? `${files.length} fotografía(s)`
            : "fotografías"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
