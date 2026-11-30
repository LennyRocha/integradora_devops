import type { TableColumn } from "react-data-table-component";
import TableStatusSpan from "../../../ui/TableStatusSpan";
import type { VehiculoType } from "../types/Vehiculo";

export const vehiculoColumns: TableColumn<VehiculoType>[] =
  [
    {
      name: "Marca",
      cell: (row) => row.marca.toPascalCase(),
      grow: 1,
    },
    {
      name: "Modelo",
      cell: (row) => row.modelo.toPascalCase(),
      grow: 1,
    },

    {
      name: "Categoría",
      cell: (row) => row.tipo.tipo.toPascalCase(),
      compact: true,
      grow: 1,
      minWidth: "100px",
    },
    {
      name: "Año",
      cell: (row) => row.ano,
      compact: true,
      width: "75px",
      grow: 0,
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
