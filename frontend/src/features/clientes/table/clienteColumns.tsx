import type { TableColumn } from "react-data-table-component";
import type { ClienteType } from "../types/Cliente";
import TableStatusSpan from "../../../ui/TableStatusSpan";
import CustomLink from "../../../ui/Link";
import type { ClienteVehiculoType } from "../../ordenes/types/ClienteVehiculo";

export const clienteColumns = (
  openVehiculoModal: (
    vehiculos: ClienteVehiculoType[],
    clienteId: string
  ) => void,
) =>
  [
    {
      name: "Nombre (s)",
      cell: (row) => row.nombre.toPascalCase(),
      minWidth: "200px",
    },
    {
      name: "Apellido paterno",
      cell: (row) => row.apellidoP.toPascalCase(),
      minWidth: "175px",
    },
    {
      name: "Apellido materno",
      cell: (row) => row.apellidoM?.toPascalCase() ?? "-",
      minWidth: "175px",
    },
    {
      name: "Télefono",
      cell: (row) => row.telefono,
      center: true,
      compact: true,
    },
    {
      name: "Vehículos",
      cell: (row) => (
        <CustomLink
          to={""}
          onClick={() => openVehiculoModal(row.vehiculos, row._id)}
          disabled={row.vehiculos.length === 0}
        >
          {row.vehiculos.length} Vehículos
        </CustomLink>
      ),
      compact: true,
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
  ] as TableColumn<ClienteType>[];
