import { DynamicIcon } from "lucide-react/dynamic";
import { NavLink } from "react-router-dom";
import useWatchResize from "../hooks/useWatchResize";

export default function RecepcionFooter() {
  const isMd = useWatchResize({
    pixeles: 768,
    metrica: "min",
  });
  return (
    <footer className="w-full flex items-center justify-center max-md:border-t max-md:border-surface-700 p-4 min-md:fixed min-md:bottom-0">
      <nav className="flex items-center justify-center gap-8 p-4 max-md:p-0  max-md:w-full max-md:justify-around rounded-lg min-md:bg-background-950 min-md:px-8">
        <NavLink
          to={"/recepcion"}
          end
          className="hover:text-primary-600 transition-colors duration-300"
          style={({ isActive }) => ({
            display: "flex",
            flexDirection: isMd ? "row" : "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.05rem",
            color: isActive
              ? "var(--color-primary-600)"
              : "var(--color-surface-300)",
            fontWeight: isActive ? "medium" : "normal",
            "&:hover": {
              color: "var(--color-primary-600)",
              textDecoration: "underline",
            },
          })}
        >
          <DynamicIcon
            name="notebook-tabs"
            size={18}
            className="inline mr-1"
          />
          Órdenes
        </NavLink>
        <NavLink
          to={"/recepcion/clientes"}
          className="hover:text-primary-600 transition-colors duration-300"
          style={({ isActive }) => ({
            flexDirection: isMd ? "row" : "column",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.05rem",
            color: isActive
              ? "var(--color-primary-600)"
              : "var(--color-surface-300)",
            fontWeight: isActive ? "medium" : "normal",
            "&:hover": {
              color: "var(--color-primary-600)",
              textDecoration: "underline",
            },
          })}
        >
          <DynamicIcon
            name="contact-round"
            size={18}
            className="inline mr-1"
          />
          Clientes
        </NavLink>
        <NavLink
          to={"/recepcion/vehiculos"}
          className="hover:text-primary-600 transition-colors duration-300"
          style={({ isActive }) => ({
            display: "flex",
            flexDirection: isMd ? "row" : "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.05rem",
            color: isActive
              ? "var(--color-primary-600)"
              : "var(--color-surface-300)",
            fontWeight: isActive ? "medium" : "normal",
            "&:hover": {
              color: "var(--color-primary-600)",
              textDecoration: "underline",
            },
          })}
        >
          <DynamicIcon
            name="car-front"
            size={18}
            className="inline mr-1"
          />
          Vehículos
        </NavLink>
      </nav>
    </footer>
  );
}
