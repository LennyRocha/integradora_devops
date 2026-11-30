import type { TableColumn } from "react-data-table-component";
import type { ServicioType } from "../types/Servicio";
import TableStatusSpan from "../../../ui/TableStatusSpan";

export const servicioColumns: TableColumn<ServicioType>[] =
  [
    {
      name: "Nombre",
      cell: (row) => row.nombre.toPascalCase(),
      minWidth: "200px",
      grow: 2,
    },
    {
      name: "Descripción",
      cell: (row) => row.descripcion,
      style: {
        whiteSpace: "normal",
        overflowWrap: "break-word",
        textAlign: "left",
      },
      minWidth: "300px",
      grow: 5,
      wrap: true,
      center: false,
    },
    {
      name: "Costo",
      cell: (row) => `${row.costo.toFixed(2)} MXN`,
      compact: true,
      center: false,
      width: "125px",
      grow: 1,
    },
    {
      name: "Creado",
      selector: (row) =>
        new Date(row.createdAt).toLocaleString("es-MX"),
      compact: true,
      minWidth: "150px",
      grow: 0,
    },
    {
      name: "Estado",
      cell: (row) => (
        <TableStatusSpan active={row.status} />
      ),
      center: true,
      compact: true,
      grow: 0,
    },
  ];
