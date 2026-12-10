import { motion } from "framer-motion";
import {
  LayoutDashboard,
  NotebookTabs,
  Users,
  ContactRound,
  Wrench,
  CarFront,
  ClipboardList,
} from "lucide-react";
import SidebarItem from "../ui/SidebarItem";
import { useLocation, useNavigate } from "react-router-dom";

const base = import.meta.env.VITE_FRONTEND_BASE;

export default function AdminSidebar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  return (
    <motion.aside
      id="aside"
      initial={{ width: 0, opacity: 0 }}
      exit={{ width: 0, opacity: 0 }}
      transition={{ duration: 0.18 }}
      animate={{
        width: "16rem",
        opacity: 1,
      }}
      className="shrink-0 h-full flex flex-col gap-2 overflow-hidden p-4 max-lg:hidden"
    >
      <div className="w-full flex gap-2 items-center justify-start">
        <img
          src={`${base}favicon.svg`}
          alt="logo"
          className="w-13 object-cover"
        />
        <div className="flex flex-col gap-0.5 items-start justify-center">
          <h5>El chino</h5>
          <small className="text-surface-400">Taller mecánico</small>
        </div>
      </div>
      <div className="w-full border-t border-surface-800" />
      <SidebarItem
        icon={<LayoutDashboard />}
        titile="Inicio"
        isActive={pathname === "/admin"}
        navigateFunc={() => navigate("/admin")}
      />
      <SidebarItem
        icon={<NotebookTabs />}
        titile="Órdenes"
        isActive={pathname.includes("/admin/ordenes")}
        navigateFunc={() => navigate("/admin/ordenes")}
      />
      <SidebarItem
        icon={<Users />}
        titile="Usuarios"
        isActive={pathname === "/admin/usuarios"}
        navigateFunc={() => navigate("/admin/usuarios")}
      />
      <SidebarItem
        icon={<ContactRound />}
        titile="Clientes"
        isActive={pathname === "/admin/clientes"}
        navigateFunc={() => navigate("/admin/clientes")}
      />
      <SidebarItem
        icon={<Wrench />}
        titile="Servicios"
        isActive={pathname === "/admin/servicios"}
        navigateFunc={() => navigate("/admin/servicios")}
      />
      <SidebarItem
        icon={<CarFront />}
        titile="Vehículos"
        isActive={pathname === "/admin/vehiculos"}
        navigateFunc={() => navigate("/admin/vehiculos")}
      />
      <SidebarItem
        icon={<ClipboardList />}
        titile="Bitácora"
        isActive={pathname === "/admin/bitacora"}
        navigateFunc={() => navigate("/admin/bitacora")}
      />
    </motion.aside>
  );
}
