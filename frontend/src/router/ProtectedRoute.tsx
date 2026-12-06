import React from "react";
import type { Rol } from "../types/Rol";
import { useAuth } from "../context/AuthProvider";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

type Props = {
  rol: Rol;
  title: string;
  component: React.ReactNode;
};

export default function ProtectedRoute({
  rol,
  title,
  component,
}: Readonly<Props>) {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  React.useLayoutEffect(() => {
    if (!isAuthenticated) {
      toast("¡Por favor inicia sesión!", {
        icon: "🔒",
      });
      void Promise.resolve(
        navigate("/", { replace: true }),
      ).catch((error) => {
        console.error(
          "Error al navegar a la página de inicio:",
          error,
        );
      });
    } else if (user?.rol !== rol) {
      toast(
        "¡No tienes permiso para acceder a esta página!",
        {
          icon: "🚫",
        },
      );
      void Promise.resolve(
        navigate("/403", { replace: true }),
      ).catch((error) => {
        console.error(
          "Error al navegar a la página de 403:",
          error,
        );
      });
    }
  }, [isAuthenticated, user, rol, navigate]);
  return (
    <>
      <title>{title}</title>
      {component}
    </>
  );
}
