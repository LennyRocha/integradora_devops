import Avatar from "../../../ui/Avatar";
import type { Mecanico } from "../../users/types/Mecanico";

type Props = {
  mecanico: Mecanico;
  isCurrentUser: boolean;
};

const MecanicoItem = ({
  mecanico,
  isCurrentUser,
}: Props) => {
  return (
    <div>
      {" "}
      <div
        key={mecanico._id}
        className=" w-full flex flex-row gap-2 rounded hover:bg-background-800 transition-colors duration-200 items-center justify-content-between p-2"
        title={mecanico.nombreCompleto}
      >
        <div className="shrink-0">
          <Avatar
            size={36}
            src={mecanico.perfilFoto?.url}
            name={mecanico.nombreCompleto}
          />
        </div>
        <div className="flex flex-col gap-1 items-start justify-center w-full">
          <span className="text-sm text-left w-full truncate">
            {`${mecanico.nombreCompleto} ${isCurrentUser ? "(Tú)" : ""}`}
          </span>
          <span className="text-surface-400 text-right text-xs shrink-0 font-light">
            {mecanico.correo || "Correo desconocido"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default MecanicoItem;
