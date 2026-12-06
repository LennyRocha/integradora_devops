import type { ServerImagen } from "../../../types/ServerImagen";
import type FotoTipo from "./FotoTipo";

export type FotoExpediente = {
  imagen: ServerImagen;
  tipo: FotoTipo;
  uploadedBy: string;
  fecha: Date;
};
