type Props = { active: boolean };

const TableStatusSpan = ({ active }: Props) => {
  return (
    <span
      className={active ? "text-green-500 font-medium" : "text-red-500 font-medium"}
    >
      {active ? "Activo" : "Inactivo"}
    </span>
  );
};

export default TableStatusSpan;
