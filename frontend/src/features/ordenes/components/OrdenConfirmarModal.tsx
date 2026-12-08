import Dialog from "../../../ui/Dialog";
import type { ModalProps } from "../../../types/ModalProps";
import {
  useQueryClient,
  useMutation,
} from "@tanstack/react-query";
import toast from "react-hot-toast";
import apiProtected from "../../../api/ApiProtected";
import type { FallaRed } from "../../../errors/FallaRed";
import OrdenEstado from "../types/OrdenEstado";

export default function OrdenConfirmarModal({
  open,
  close,
  id,
}: Readonly<ModalProps>) {
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: () =>
      apiProtected.patch(`/ordenes/status/${id}`, {
        estado: OrdenEstado.ENTREGADO,
      }),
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
        .invalidateQueries({ queryKey: ["ordenes"] })
        .then(() => {
          close();
          toast.success(`!${response.data.message}!`);
        })
        .catch(console.error);
      client
        .invalidateQueries({
          queryKey: ["dashboard"],
        })
        .catch(console.error);
    },
    onError: (error: FallaRed) => {
      toast.error(`!${error.message}!`);
    },
  });
  return (
    <Dialog
      open={open}
      close={close}
      width={"min(600px, 100%)"}
      title="¿Confirmar entrega de órden?"
      confrimText="Confirmar"
      cancelText="Cancelar"
      onConfirm={mutation.mutate}
      isLoading={mutation.status === "pending"}
    >
      <p>
        ¿Estás seguro de confirmar la entrega de esta órden
        de servicio? Ten en cuenta que esta acción no se
        puede deshacer.
      </p>
    </Dialog>
  );
}
