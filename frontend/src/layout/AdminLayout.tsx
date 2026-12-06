/* eslint-disable react-hooks/set-state-in-effect */
import { AnimatePresence } from "framer-motion";
import React from "react";
import useWatchResize from "../hooks/useWatchResize";
import AdminMobileSidebar from "../components/AdminMobileSidebar";
import AdminSidebar from "../components/AdminSidebar";
import AdminHeader from "../components/AdminHeader";
import { Outlet, useNavigate } from "react-router-dom";
import useSSE from "../hooks/useSSE";
import ToastAccion from "../ui/ToastAccion";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import type { OrdenEvent } from "../features/ordenes/types/OrdenEvent";
import { useAuth } from "../context/AuthProvider";
import { getEventToastContent } from "../features/ordenes/utils/getEventToastContent";

export default function AdminLayout() {
  const isLg = useWatchResize({
    pixeles: 1024,
    metrica: "min",
  });

  const navigate = useNavigate();

  const [popoverOpen, setPopoverOpen] =
    React.useState(false);
  const [sidebarOpen, setSidebarOpen] =
    React.useState(true);
  const [dropdownVisible, setDropdownVisible] =
    React.useState(false);

  const audio = new Audio("/sounds/audio.wav");
  const client = useQueryClient();
  const { user } = useAuth();
  const { abort } = useSSE({
    url: "/sse/ordenes",
    onopen() {},
    onmessage(msg) {
      if (msg.data) {
        const data: OrdenEvent = JSON.parse(msg.data);
        if (data.data.by !== user?.correo) {
          const { title, description } =
            getEventToastContent(data.event);
          toast.custom((t) => (
            <ToastAccion
              t={t}
              title={title}
              body={description}
              icono="sticky-note"
              closeText="Ver"
              onPress={() =>
                navigate("/admin/ordenes", {
                  replace: true,
                })
              }
            />
          ));
          audio.pause();
          audio.currentTime = 0;

          audio.play().catch((error) => {
            console.error(
              "Error reproduciendo notificación:",
              error.name,
              error.message,
            );
          });
        }
        client
          .invalidateQueries({ queryKey: ["ordenes"] })
          .catch(console.error);
      }
    },
    onerror() {},
    onclose() {},
  });

  React.useEffect(() => {
    return () => {
      abort();
    };
  }, [abort]);

  React.useEffect(() => {
    const handleClickPopoverOutside = (
      event: MouseEvent,
    ) => {
      const navElement = document.getElementById("nav");
      const menuButton =
        document.getElementById("toggle-menu");
      const target = event.target as Node;

      if (
        navElement &&
        !navElement.contains(target) &&
        !menuButton?.contains(target)
      ) {
        setPopoverOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickPopoverOutside,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickPopoverOutside,
      );
    };
  }, []);
  React.useEffect(() => {
    const handleClickDropdownOutside = (
      event: MouseEvent,
    ) => {
      const dd = document.getElementById("user_dd");
      const target = event.target as Node;

      if (dd && !dd.contains(target)) {
        setDropdownVisible(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickDropdownOutside,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickDropdownOutside,
      );
    };
  }, []);
  React.useEffect(() => {
    if (sidebarOpen && !isLg) {
      setSidebarOpen(false);
    }
    if (popoverOpen && isLg) {
      setPopoverOpen(false);
    }
  }, [isLg, popoverOpen, sidebarOpen]);
  React.useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPopoverOpen(false);
        setSidebarOpen(false);
        setDropdownVisible(false);
      }
    };
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <main
      className="w-full h-dvh flex flex-col gap-2 overflow-hidden relative"
      aria-label="Navegación principal admin"
    >
      <AnimatePresence>
        {popoverOpen && (
          <AdminMobileSidebar
            togglePopover={setPopoverOpen}
          />
        )}
      </AnimatePresence>
      <section className="flex-1 min-h-0 flex flex-row">
        <AnimatePresence>
          {sidebarOpen && <AdminSidebar />}
        </AnimatePresence>
        <div className="flex-1 min-w-0 min-h-0 flex flex-col">
          <AdminHeader
            setSidebarOpen={setSidebarOpen}
            setPopoverOpen={setPopoverOpen}
            setDropdownVisible={setDropdownVisible}
            dropdownVisible={dropdownVisible}
          />
          <div className="flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden max-w-7xl mx-auto w-full">
            <Outlet />
          </div>
        </div>
      </section>
    </main>
  );
}
