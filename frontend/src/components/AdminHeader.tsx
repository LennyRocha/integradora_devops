import {
  Menu,
  User,
  LogOut,
  LoaderCircle,
} from "lucide-react";
import React from "react";
import Avatar from "../ui/Avatar";
import Button from "../ui/Button";
import { Dropdown, DropdownParent } from "../ui/Dropdown";
import useWatchResize from "../hooks/useWatchResize";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";
import { useMutation } from "@tanstack/react-query";
import apiProtected from "../api/ApiProtected";
import type { FallaRed } from "../errors/FallaRed";
import toast from "react-hot-toast";

const base = import.meta.env.VITE_FRONTEND_BASE;

type Props = {
  setSidebarOpen: React.Dispatch<
    React.SetStateAction<boolean>
  >;
  setPopoverOpen: React.Dispatch<
    React.SetStateAction<boolean>
  >;
  setDropdownVisible: React.Dispatch<
    React.SetStateAction<boolean>
  >;
  dropdownVisible: boolean;
};

export default function AdminHeader({
  setSidebarOpen,
  setPopoverOpen,
  setDropdownVisible,
  dropdownVisible,
}: Readonly<Props>) {
  const { user, refreshToken, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isLg = useWatchResize({
    pixeles: 1024,
    metrica: "min",
  });
  const isMd = useWatchResize({
    pixeles: 768,
    metrica: "min",
  });
  const ref = React.useRef<HTMLButtonElement>(null);
  const mutation = useMutation({
    mutationFn: () =>
      apiProtected.post("/auth/logout", {
        refreshToken,
      }),
    onSuccess: () => {
      setDropdownVisible(false);
      toast.success("¡Sesión cerrada con éxito!");
      setTimeout(() => {
        logout();
      }, 1000);
    },
    onError: (error: FallaRed) => {
      setDropdownVisible(false);
      toast.error(
        error.message ??
          "Ocurrió un error al procesar la solicitud. Por favor, intenta de nuevo.",
      );
    },
  });
  return (
    <header className="w-full flex justify-between items-center p-4 shrink-0 h-fit border-b border-surface-800">
      <Button
        id="toggle-menu"
        type="button"
        onClick={() =>
          isLg
            ? setSidebarOpen((prev) => !prev)
            : setPopoverOpen((prev) => !prev)
        }
        aria-label="Abrir menú de navegación en vista móvil"
        iconButton
      >
        <Menu size={18} />
      </Button>
      <div className="flex gap-2 items-center justify-start min-md:hidden">
        <img
          src={`${base}favicon.svg`}
          alt="logo"
          className="w-13 object-cover"
        />
        <div className="flex flex-col gap-0.5 items-start justify-center">
          <h5>El chino</h5>
          <small className="text-surface-400">
            Taller mecánico
          </small>
        </div>
      </div>
      <DropdownParent id="user_dd">
        <button
          className="flex items-center gap-1 rounded  hover:inset-shadow-2xl inset-shadow-gray-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600  transition duration-100 ease-in-out  py-1 px-2"
          ref={ref}
          onClick={() =>
            setDropdownVisible((prev) => !prev)
          }
        >
          <Avatar
            name={user?.nombre ?? "Admin"}
            src={user?.perfilFoto?.url}
            size={36}
          />
          <span className="flex flex-col text-left text-sm ml-2 max-md:hidden">
            <b>{`${user?.nombre} ${user?.apellidoP} ${user?.apellidoM ?? ""}`}</b>
            <small className="text-surface-400 text-xs">
              {" "}
              {user?.rol.toPascalCase() ?? "Admin"}
            </small>
          </span>
        </button>
        <Dropdown
          anchorRef={ref}
          visible={dropdownVisible}
          useParentWidth={isMd}
          align="right"
        >
          {" "}
          <span className="flex flex-col text-left text-sm">
            <b>{`${user?.nombre} ${user?.apellidoP} ${user?.apellidoM ?? ""}`}</b>
            <small className="text-surface-400 text-xs">
              {" "}
              {user?.rol.toPascalCase() ?? "Admin"}
            </small>
          </span>
          <div className="w-full border-t border-surface-700" />
          <button
            className="text-left p-2 rounded hover:bg-background-800 transition duration-300 ease-out"
            onClick={() => {
              if (mutation.status === "pending") return;
              void Promise.resolve(
                navigate("/perfil", {
                  state: { from: pathname },
                }),
              );
            }}
          >
            <User size={16} className="inline mr-2" />
            Mi perfil
          </button>
          <button
            className="text-primary-600 text-left p-2 rounded hover:bg-background-800 transition duration-300 ease-out"
            onClick={() => {
              if (mutation.status === "pending") return;
              mutation.mutate();
            }}
          >
            {mutation.status === "pending" ? (
              <LoaderCircle
                size={16}
                className="inline mr-2 animate-spin"
              />
            ) : (
              <LogOut size={16} className="inline mr-2" />
            )}
            {mutation.status === "pending"
              ? "Cerrando..."
              : "Cerrar sesión"}
          </button>
        </Dropdown>
      </DropdownParent>
    </header>
  );
}
