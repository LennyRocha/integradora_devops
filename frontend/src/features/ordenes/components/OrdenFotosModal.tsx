import React from "react";
import type { ModalProps } from "../../../types/ModalProps";
import type { FotoExpediente } from "../types/FotoExpediente";
export default function OrdenFotosModal({
  open,
  close,
  id,
  list,
}: Readonly<ModalProps & { list: FotoExpediente[] }>) {
  return <div>OrdenFotosModal</div>;
}
