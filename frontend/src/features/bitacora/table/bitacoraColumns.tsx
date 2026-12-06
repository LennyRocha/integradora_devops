import type { TableColumn } from "react-data-table-component";
import type { BitacoraType } from "../types/Bitacora";
import BitacoraSpan from "../../../ui/BitacoraSpan";

export const bitacoraColumns: TableColumn<BitacoraType>[] =
  [
    {
      name: "Usuario",
      cell: (row) => row.usuario?.correo || "Desconocido",
      maxWidth: "200px",
    },
    {
      name: "Acción",
      cell: (row) => row.accion,
      style: {
        whiteSpace: "normal",
        wordWrap: "break-word",
        textAlign: "left",
        flexGrow: 1,
      },
      minWidth: "300px",
      center: false,
    },
    {
      name: "Tipo",
      cell: (row) => <BitacoraSpan tipo={row.tipo} />,
      compact: true,
      center: true,
      width: "100px",
    },
    {
      name: "Dirección IP órigen",
      cell: (row) => row.ipOrigen,
      compact: true,
      center: true,
      width: "175px",
    },
    {
      name: "Fecha de registro",
      selector: (row) =>
        new Date(row.createdAt).toLocaleString("es-MX"),
      compact: true,
      center: true,
      maxWidth: "200px",
    },
  ];
