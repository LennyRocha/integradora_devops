import React from "react";
import type { PageProps } from "../types/PageProps";
import SectionHeader from "../ui/SectionHeader";
import { useNavigate } from "react-router-dom";
import AnimatedSection from "../ui/AnimatedSection";
import { MediumInput } from "../ui/Inputs";

export default function OrdenNewPage({
  bread,
}: Readonly<PageProps>) {
  const navigate = useNavigate();
  return (
    <article
      className="flex flex-col gap-4 p-4 h-full"
      aria-label="Panel de órdenes de servicio"
    >
      <SectionHeader
        title="Nueva órden de servicio"
        subtitle="Crea una nueva órden de servicio para un cliente"
        breads={[
          {
            label: "Taller",
            href: "/",
            readonly: true,
          },
          bread,
          {
            label: "Órdenes",
            href: "/admin/ordenes",
          },
          {
            label: "Nueva órden",
            href: "/admin/ordenes/nueva",
          },
        ]}
        mainButtonProps={{
          onClick() {
            void Promise.resolve(
              navigate("/admin/ordenes", { replace: true }),
            );
          },
          text: "Volver",
          icon: "chevron-left",
        }}
      />
      <AnimatedSection className="flex flex-col gap-4 w-full">
        <div className="flex flex-col gap-4 w-full">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Formulario de nueva órden de servicio
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Completa el formulario para crear una nueva
            órden de servicio.
          </p>
        </div>
        <MediumInput
          label="cliente"
          placeholder="Nombre del cliente"
        />
        <MediumInput
          label="vehículo"
          placeholder="Marca y modelo del vehículo"
        />
        <MediumInput
          label="razón del servicio"
          placeholder="Descripción breve del servicio"
        />
      </AnimatedSection>
    </article>
  );
}
