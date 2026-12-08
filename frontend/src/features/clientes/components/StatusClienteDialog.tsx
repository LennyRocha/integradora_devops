import Dialog from "../../../ui/Dialog";
import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import apiProtected from "../../../api/ApiProtected";
import toast from "react-hot-toast";
import type { FallaRed } from "../../../errors/FallaRed";

type Props = {
  id: string;
  active: boolean;
  open: boolean;
  close: () => void;
};

export default function StatusClienteDialog({
  id,
  active = true,
  open,
  close,
}: Readonly<Props>) {
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: () =>
      apiProtected.patch(`/clientes/status/${id}`),
    onSuccess: (response) => {
      client
        .invalidateQueries({
          queryKey: ["clientes:buscar"],
        })
        .catch(console.error);
      client
        .invalidateQueries({
          queryKey: ["dashboard"],
        })
        .catch(console.error);
      client
        .invalidateQueries({ queryKey: ["clientes"] })
        .then(() => {
          close();
          toast.success(`!${response.data.message}!`);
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
      title="¿Cambiar estado?"
      confrimText="Confirmar"
      cancelText="Cancelar"
      onConfirm={mutation.mutate}
      isLoading={mutation.status === "pending"}
    >
      <p>
        ¿Estás seguro de {active ? "desactivar" : "activar"}{" "}
        este cliente? Ten en cuenta que esto puede afectar
        la disponibilidad de este cliente en el sistema.
      </p>
    </Dialog>
  );
}
