import type { PageProps } from "../types/PageProps";
import SectionHeader from "../ui/SectionHeader";

export default function OrdenesPage({
  bread,
}: Readonly<PageProps>) {
  return (
    <article
      className="flex flex-col gap-4 p-4"
      aria-label="Panel de órdenes de servicio"
    >
      <SectionHeader
        title="Tablero de órdenes de servicio"
        subtitle="Administra las órdenes de servicio del taller"
        showButtons={false}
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
        ]}
        mainButtonProps={{
          onClick() {},
          text: "",
        }}
      />
    </article>
  );
}
