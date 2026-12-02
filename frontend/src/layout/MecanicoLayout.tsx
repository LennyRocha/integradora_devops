import React from "react";
import { Outlet } from "react-router-dom";
import MecanicoHeader from "../components/MecanicoHeader";

export default function MecanicoLayout() {
  const [dropdownVisible, setDropdownVisible] =
    React.useState(false);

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
      aria-label="Navegación principal mecánico"
    >
      <section className="flex-1 min-w-0 min-h-0 flex flex-col">
        <MecanicoHeader
          setDropdownVisible={setDropdownVisible}
          dropdownVisible={dropdownVisible}
        />
        <div className="flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden max-w-7xl mx-auto w-full">
          <Outlet />
        </div>
      </section>
    </main>
  );
}
