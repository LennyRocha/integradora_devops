import { Edit } from "lucide-react";
import Button from "../../../ui/Button";
import ListItem from "../../../ui/ListItem";
import Modal from "../../../ui/Modal";
import type { ClienteVehiculoType } from "../../ordenes/types/ClienteVehiculo";

type Props = {
  open: boolean;
  close: () => void;
  vehiculosCliente: ClienteVehiculoType[] | null;
  setVehicle: (vehiculo: ClienteVehiculoType) => void;
};

export default function VehiculosClientModal({
  open,
  close,
  vehiculosCliente,
  setVehicle,
}: Readonly<Props>) {
  return (
    <Modal
      open={open}
      close={close}
      width={"min(600px, 100%)"}
    >
      <Modal.Header>
        <h3>Lista de vehículos</h3>
        <p className="mt-1 text-sm text-surface-400">
          Selecciona un vehículo para modificar sus datos.
        </p>
      </Modal.Header>
      <Modal.Body>
        {vehiculosCliente?.length ? (
          <ul className="flex flex-col gap-2">
            {vehiculosCliente.map((vehiculo) => (
              <li key={vehiculo._id}>
                <ListItem
                  key={vehiculo._id}
                  title={`${vehiculo.vehiculo.marca} ${vehiculo.vehiculo.modelo} ${vehiculo.vehiculo.ano}`}
                  subtitle={`Categoría: ${vehiculo.vehiculo.tipo.tipo} | Color: ${vehiculo.color}`}
                  textComplement={vehiculo.placas}
                  description={vehiculo.detallesReferencia}
                  rightContent={
                    <Button
                      iconButton
                      onClick={() => setVehicle(vehiculo)}
                    >
                      <Edit size={18} />
                    </Button>
                  }
                />
              </li>
            ))}
          </ul>
        ) : (
          <p>No hay vehículos registrados.</p>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button onClick={close} variant="tertiary">
          Cerrar
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
