import type { TableColumn } from "react-data-table-component";
import type { OrdenServicio } from "../types/OrdenServicio";
import CustomLink from "../../../ui/Link";
import OrdenEstadoSpan from "../ui/OrdenEstadoSpan";

export const historialColumns: TableColumn<OrdenServicio>[] =
  [
    {
      name: "No. de órden",
      cell: (row) => `#${row.numOrden}`,
      minWidth: "100px",
    },
    {
      name: "Cliente",
      cell: (row) => row.cliente.nombreCompleto,
      style: {
        whiteSpace: "normal",
        overflowWrap: "break-word",
        textAlign: "left",
      },
      minWidth: "200px",
      grow: 1,
      wrap: true,
      center: false,
    },
    {
      name: "Subtotal",
      cell: (row) => `${row.subtotal.toFixed(2)} MXN`,
      compact: true,
      center: false,
      minWidth: "100px",
      grow: 1,
    },
    {
      name: "Fecha registro",
      selector: (row) =>
        new Date(row.createdAt).toLocaleString("es-MX").split(",")[0],
      compact: true,
      minWidth: "125px",
      grow: 0,
    },
    {
      name: "Fecha entrega",
      selector: (row) =>
        new Date(row.fechaEntrega || new Date())
          .toLocaleString("es-MX")
          .split(",")[0],
      compact: true,
      minWidth: "100px",
      grow: 0,
    },
    {
      name: "Estado",
      cell: (row) => (
        <OrdenEstadoSpan estado={row.estado} />
      ),
      compact: true,
      center: true,
      minWidth: "100px",
      grow: 0,
    },
    {
      name: "Detalles",
      cell: (row) => (
        <CustomLink
          to={`/admin/ordenes/${row._id}`}
          disabled={false}
        >
          Ver más
        </CustomLink>
      ),
      center: true,
      compact: true,
      grow: 0,
    },
  ];
