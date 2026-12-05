/* eslint-disable react-hooks/set-state-in-effect */
import React from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  Search,
  Plus,
  Trash2,
  Wrench,
  Package,
} from "lucide-react";
import toast from "react-hot-toast";
import type { ModalProps } from "../../../types/ModalProps";
import apiProtected from "../../../api/ApiProtected";
import {
  RespuestaInvalida,
  type FallaRed,
} from "../../../errors/FallaRed";
import Button from "../../../ui/Button";
import { MediumInput } from "../../../ui/Inputs";
import LoadingWrapper from "../../../ui/LoadingWrapper";
import Modal from "../../../ui/Modal";
import type { Refaccion } from "../../refacciones/types/Refaccion";
import type { ServicioType } from "../../servicios/types/Servicio";
import MandatoryFieldsSpan from "../../../ui/MandatoryFieldsSpan";

type Props = ModalProps & {
  serviciosActuales: Array<ServicioType>;
  refaccionesActuales: Refaccion[];
};

type RefaccionDraft = {
  nombre: string;
  descripcion: string;
  costo: string;
  cantidad: string;
};

const emptyRefaccion: RefaccionDraft = {
  nombre: "",
  descripcion: "",
  costo: "",
  cantidad: "1",
};

export default function OrdenComplementosModal({
  open,
  close,
  id,
  serviciosActuales,
  refaccionesActuales,
}: Readonly<Props>) {
  const client = useQueryClient();
  const [selectedServices, setSelectedServices] =
    React.useState<ServicioType[]>([]);
  const [refacciones, setRefacciones] = React.useState<
    Refaccion[]
  >([]);
  const [search, setSearch] = React.useState("");
  const [draft, setDraft] =
    React.useState<RefaccionDraft>(emptyRefaccion);
  const [errorBack, setErrorBack] =
    React.useState<RespuestaInvalida | null>(null);

  const serviciosQuery = useQuery({
    queryKey: ["servicios", "catalogo"],
    queryFn: () =>
      apiProtected
        .get("/servicios/buscar")
        .then((res) => res.data.data as ServicioType[]),
    enabled: open,
  });

  React.useEffect(() => {
    if (!open) return;
    setSelectedServices(serviciosActuales);
    setRefacciones(
      refaccionesActuales.map((refaccion) => ({
        ...refaccion,
      })),
    );
    setDraft(emptyRefaccion);
    setSearch("");
    setErrorBack(null);
  }, [open, id, serviciosActuales, refaccionesActuales]);

  const servicios = serviciosQuery.data ?? [];
  const filteredServices = servicios.filter((servicio) =>
    `${servicio.nombre} ${servicio.descripcion}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const selectedServiceDetails = selectedServices
    .map((service) =>
      servicios.find(
        (servicio) => servicio._id === service._id,
      ),
    )
    .filter((servicio): servicio is ServicioType =>
      Boolean(servicio),
    );

  const totalServicios = selectedServiceDetails.reduce(
    (total, servicio) => total + Number(servicio.costo),
    0,
  );
  const totalRefacciones = refacciones.reduce(
    (total, refaccion) =>
      total + Number(refaccion.costo) * refaccion.cantidad,
    0,
  );
  const subtotal = totalServicios + totalRefacciones;

  const mutation = useMutation({
    mutationFn: () =>
      apiProtected.put(`/ordenes/${id}`, {
        servicios: selectedServices,
        refacciones,
      }),
    onMutate: () => setErrorBack(null),
    onSuccess: (response) => {
      client
        .invalidateQueries({ queryKey: ["ordenes"] })
        .then(() => {
          toast.success(
            response.data.message ??
              "Complementos actualizados correctamente",
          );
          close();
        })
        .catch(console.error);
    },
    onError: (error: FallaRed) => {
      if (error instanceof RespuestaInvalida)
        setErrorBack(error);
      toast.error(
        error.message ??
          "Ocurrió un error al actualizar los complementos.",
      );
    },
  });

  const addRefaccion = () => {
    const nombre = draft.nombre.trim();
    const descripcion = draft.descripcion.trim();
    const costo = Number(draft.costo);
    const cantidad = Number(draft.cantidad);

    if (
      !nombre ||
      !descripcion ||
      !draft.costo ||
      !draft.cantidad
    ) {
      toast.error(
        "Completa todos los campos de la refacción.",
      );
      return;
    }
    if (
      !Number.isFinite(costo) ||
      costo < 0 ||
      !Number.isInteger(cantidad) ||
      cantidad < 1
    ) {
      toast.error(
        "Verifica el costo y la cantidad de la refacción.",
      );
      return;
    }
    if (refacciones.length >= 20) {
      toast.error(
        "No puedes agregar más de 20 refacciones.",
      );
      return;
    }

    setRefacciones((current) => [
      ...current,
      { nombre, descripcion, costo, cantidad },
    ]);
    setDraft(emptyRefaccion);
  };

  const toggleService = (service: ServicioType) => {
    setSelectedServices((current) =>
      current.some((s) => s._id === service._id)
        ? current.filter((s) => s._id !== service._id)
        : current.length < 20
          ? [...current, service]
          : (toast.error(
              "No puedes seleccionar más de 20 servicios.",
            ),
            current),
    );
  };

  const onCancel = () => {
    setSelectedServices([]);
    setRefacciones([]);
    setDraft(emptyRefaccion);
    close();
  };

  const canSave = selectedServices.length > 0;

  return (
    <Modal
      open={open}
      close={onCancel}
      width="min(900px, 100%)"
      height="min(850px, calc(100dvh - 2rem))"
    >
      <Modal.Header>
        <div>
          <h3 className="text-lg font-semibold">
            Agregar complementos
          </h3>
          <p className="mt-1 text-sm text-surface-400">
            Selecciona los servicios y registra las
            refacciones necesarias.
          </p>
        </div>
      </Modal.Header>

      <Modal.Body>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <section className="min-w-0 space-y-2">
            <div className="flex items-center gap-2">
              <Wrench
                size={18}
                className="text-primary-500"
              />
              <h4 className="font-semibold">Servicios</h4>
              <span className="ml-auto text-xs text-surface-400">
                {selectedServices.length}/20 seleccionados
              </span>
            </div>
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-500"
              />
              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Buscar servicio..."
                className="w-full rounded-md border border-surface-700 bg-background-950 py-2.5 pl-9 pr-3 text-sm text-surface-100 outline-none focus:border-primary-500"
              />
            </div>
            <LoadingWrapper
              loading={
                serviciosQuery.isFetching &&
                !serviciosQuery.data
              }
            >
              <div className="max-h-72 space-y-2 overflow-y-auto w-full">
                {filteredServices.map((servicio) => {
                  const selected = selectedServices.some(
                    (s) => s._id === servicio._id,
                  );
                  return (
                    <button
                      type="button"
                      key={servicio._id}
                      onClick={() =>
                        toggleService(servicio)
                      }
                      className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors ${selected ? "border-primary-500 bg-primary-500/10" : "border-surface-700 bg-background-950 hover:border-surface-500"}`}
                    >
                      <span
                        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border text-xs ${selected ? "border-primary-500 bg-primary-500 text-white" : "border-surface-600"}`}
                      >
                        {selected ? "✓" : ""}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium">
                          {servicio.nombre}
                        </span>
                        <span className="mt-0.5 block text-xs text-surface-400">
                          {servicio.descripcion}
                        </span>
                      </span>
                      <span className="shrink-0 text-sm font-semibold tabular-nums">
                        ${Number(servicio.costo).toFixed(2)}
                      </span>
                    </button>
                  );
                })}
                {filteredServices.length === 0 && (
                  <p className="rounded-lg border border-dashed border-surface-700 p-5 text-center text-sm text-surface-400">
                    {servicios.length
                      ? "No hay servicios que coincidan con la búsqueda."
                      : "No hay servicios disponibles."}
                  </p>
                )}
              </div>
            </LoadingWrapper>
            {selectedServiceDetails.length > 0 && (
              <div className="rounded-lg bg-background-950 p-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-surface-400">
                  Servicios seleccionados
                </p>
                <div className="space-y-1.5">
                  {selectedServiceDetails.map(
                    (servicio) => (
                      <div
                        key={servicio._id}
                        className="flex items-center justify-between gap-2 text-sm"
                      >
                        <span className="truncate">
                          {servicio.nombre}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            toggleService(servicio)
                          }
                          className="rounded p-1 text-surface-400 hover:bg-background-800 hover:text-primary-400"
                          aria-label={`Quitar ${servicio.nombre}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ),
                  )}
                </div>
              </div>
            )}
          </section>

          <section className="min-w-0 space-y-2">
            <div className="flex items-center gap-2">
              <Package
                size={18}
                className="text-primary-500"
              />
              <h4 className="font-semibold">Refacciones</h4>
              <span className="ml-auto text-xs text-surface-400">
                {refacciones.length}/20 agregadas
              </span>
            </div>
            <div className="space-y-2 rounded-lg border border-surface-700 bg-background-950 p-4">
              <MediumInput
                label="Nombre"
                placeholder="Ej. Filtro de aceite"
                value={draft.nombre}
                maxLength={50}
                fullWidth
                required
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    nombre: event.target.value,
                  }))
                }
              />
              <MediumInput
                label="Descripción"
                placeholder="Detalles de la refacción"
                value={draft.descripcion}
                maxLength={75}
                fullWidth
                required
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    descripcion: event.target.value,
                  }))
                }
              />
              <div className="grid grid-cols-2 gap-2">
                <MediumInput
                  label="Costo unitario"
                  placeholder="0.00"
                  type="number"
                  min="0"
                  step="0.01"
                  value={draft.costo}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      costo: event.target.value,
                    }))
                  }
                  fullWidth
                  required
                />
                <MediumInput
                  label="Cantidad"
                  type="number"
                  min="1"
                  step="1"
                  value={draft.cantidad}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      cantidad: event.target.value,
                    }))
                  }
                  fullWidth
                  required
                />
              </div>
              <MandatoryFieldsSpan />
              <Button
                fullWidth
                variant="cta"
                onClick={addRefaccion}
                disabled={refacciones.length >= 20}
              >
                <Plus size={16} /> Agregar refacción
              </Button>
            </div>
            <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
              {refacciones.map((refaccion, index) => (
                <div
                  key={`${refaccion.nombre}-${index}`}
                  className="flex items-start gap-3 rounded-lg border border-surface-700 p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">
                      {refaccion.nombre}{" "}
                      <span className="text-surface-400">
                        × {refaccion.cantidad}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-surface-400">
                      {refaccion.descripcion}
                    </p>
                    <p className="mt-1 text-xs font-semibold tabular-nums">
                      $
                      {(
                        refaccion.costo * refaccion.cantidad
                      ).toFixed(2)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setRefacciones((current) =>
                        current.filter(
                          (_, i) => i !== index,
                        ),
                      )
                    }
                    className="rounded p-1 text-surface-400 hover:bg-background-800 hover:text-primary-400"
                    aria-label={`Eliminar ${refaccion.nombre}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              {refacciones.length === 0 && (
                <p className="rounded-lg border border-dashed border-surface-700 p-5 text-center text-sm text-surface-400">
                  Las refacciones que agregues aparecerán
                  aquí.
                </p>
              )}
            </div>
          </section>
        </div>

        <div className="mt-4 rounded-lg border border-surface-700 bg-background-950 p-4">
          <div className="flex justify-between text-sm text-surface-300">
            <span>Servicios</span>
            <span className="tabular-nums">
              ${totalServicios.toFixed(2)}
            </span>
          </div>
          <div className="mt-2 flex justify-between text-sm text-surface-300">
            <span>Refacciones</span>
            <span className="tabular-nums">
              ${totalRefacciones.toFixed(2)}
            </span>
          </div>
          <div className="mt-3 flex justify-between border-t border-surface-700 pt-3 font-semibold">
            <span>Subtotal de complementos</span>
            <span className="tabular-nums">
              ${subtotal.toFixed(2)}
            </span>
          </div>
        </div>
        {errorBack && (
          <p
            role="alert"
            className="mt-3 text-sm text-primary-400"
          >
            {errorBack.message}
          </p>
        )}
        {(!selectedServices.length ||
          !refacciones.length) && (
          <p className="mt-3 text-xs text-primary-600">
            Agrega al menos un servicio para poder guardar
            los complementos de la orden.
          </p>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button onClick={onCancel} variant="tertiary">
          Cancelar
        </Button>
        <Button
          variant="tertiary"
          onClick={() => mutation.mutate()}
          disabled={
            !canSave ||
            mutation.isPending ||
            (selectedServices.length > 0 &&
              selectedServiceDetails.length !==
                selectedServices.length)
          }
          isWaiting={mutation.isPending}
        >
          Guardar
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
