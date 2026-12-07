import type { FotoExpediente } from "../features/ordenes/types/FotoExpediente";

type Props = {
  foto: FotoExpediente;
};

const OrdenFoto = ({ foto }: Props) => {
  return (
    <a
      key={foto.imagen.publicId}
      href={foto.imagen.url}
      target="_blank"
      rel="noopener noreferrer"
      className="aspect-video rounded-lg overflow-hidden bg-background-800 border border-background-700"
      title={`Suibida el ${foto.fecha.toLocaleString("es-MX")}`}
    >
      <img
        src={foto.imagen.url}
        alt="Fotografía del expediente"
        loading="lazy"
        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
      />
    </a>
  );
};

export default OrdenFoto;
