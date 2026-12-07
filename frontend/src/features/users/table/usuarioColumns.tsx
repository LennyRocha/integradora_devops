import type { TableColumn } from "react-data-table-component";
import type { UsuarioType } from "../types/Usuario";
import Avatar from "../../../ui/Avatar";
import TableStatusSpan from "../../../ui/TableStatusSpan";

export const usuarioColumns: TableColumn<UsuarioType>[] = [
  {
    name: "Avatar",
    cell: (row) => (
      <Avatar name={row.nombre} src={row.perfilFoto?.url} />
    ),
    center: true,
    compact: true,
    width: "70px",
    grow: 0,
  },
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
    name: "Correo electrónico",
    cell: (row) => row.correo,
    minWidth: "200px",
    wrap: false,
    grow: 1,
  },
  {
    name: "Télefono",
    cell: (row) => row.telefono ?? "-",
    center: true,
    compact: true,
    grow: 0,
  },
  {
    name: "Rol",
    cell: (row) => row.rol.toPascalCase(),
    compact: true,
    grow: 0,
  },
  {
    name: "Estado",
    cell: (row) => <TableStatusSpan active={row.status} />,
    center: true,
    compact: true,
    grow: 0,
  },
  /*{
    name: "Registrado",
    selector: (row) =>
      new Date(row.createdAt).toLocaleString("es-MX"),
    compact: true,
    minWidth: "150px",
  },*/
];
