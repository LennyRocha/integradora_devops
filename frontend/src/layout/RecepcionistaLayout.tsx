import React from "react";
import { Outlet, useNavigate } from "react-router-dom";
import useSSE from "../hooks/useSSE";
import ToastAccion from "../ui/ToastAccion";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import type { OrdenEvent } from "../features/ordenes/types/OrdenEvent";
import { useAuth } from "../context/AuthProvider";
import { getEventToastContent } from "../features/ordenes/utils/getEventToastContent";
import RecepcionFooter from "../components/RecepcionFooter";
import RecepcionHeader from "../components/RecepcionHeader";

export default function RecepcionistaLayout() {
  const [dropdownVisible, setDropdownVisible] =
    React.useState(false);

  const navigate = useNavigate();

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
                navigate("/recepcion", { replace: true })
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
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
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
      aria-label="Navegación principal recepcionista"
    >
      <section className="flex-1 min-w-0 min-h-0 flex flex-col relative">
        <RecepcionHeader
          setDropdownVisible={setDropdownVisible}
          dropdownVisible={dropdownVisible}
        />
        <div className="flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden max-w-7xl mx-auto w-full">
          <Outlet />
        </div>
        <RecepcionFooter />
      </section>
    </main>
  );
}
