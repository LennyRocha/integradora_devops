import { motion } from "framer-motion";
import CustomLink from "../ui/Link";

type Props = {
  togglePopover: (open: boolean) => void;
};

export default function AdminMobileSidebar({
  togglePopover,
}: Readonly<Props>) {
  return (
    <motion.nav
      id="nav"
      className="flex flex-col gap-2 p-4 bg-background-950 absolute top-18 left-0 w-full z-20 shadow-lg min-lg:hidden"
      initial={{ opacity: 0, y: -15, height: 0 }}
      animate={{
        opacity: 1,
        y: 0,
        height: "auto",
      }}
      exit={{ opacity: 0, y: -15, height: 0 }}
      transition={{
        duration: 0.18,
        ease: "easeOut",
      }}
    >
      <div className="py-2">
        <CustomLink
          to={"/admin"}
          onClick={() => togglePopover(false)}
          disabled={false}
        >
          Inicio
        </CustomLink>
      </div>
      <div className="py-3">
        <CustomLink
          to={"/admin/ordenes"}
          onClick={() => togglePopover(false)}
          disabled={false}
        >
          Órdenes
        </CustomLink>
      </div>
      <div className="py-2">
        <CustomLink
          to={"/admin/usuarios"}
          onClick={() => togglePopover(false)}
          disabled={false}
        >
          Usuarios
        </CustomLink>
      </div>
      <div className="py-3">
        <CustomLink
          to={"/admin/clientes"}
          onClick={() => togglePopover(false)}
          disabled={false}
        >
          Clientes
        </CustomLink>
      </div>
      <div className="py-3">
        <CustomLink
          to={"/admin/servicios"}
          onClick={() => togglePopover(false)}
          disabled={false}
        >
          Servicios
        </CustomLink>
      </div>
      <div className="py-3">
        <CustomLink
          to={"/admin/vehiculos"}
          onClick={() => togglePopover(false)}
          disabled={false}
        >
          Vehículos
        </CustomLink>
      </div>
      <div className="py-3">
        <CustomLink
          to={"/admin/bitacora"}
          onClick={() => togglePopover(false)}
          disabled={false}
        >
          Bitácora
        </CustomLink>
      </div>
    </motion.nav>
  );
}
