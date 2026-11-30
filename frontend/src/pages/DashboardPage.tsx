import { useAuth } from "../context/AuthProvider";
import SectionHeader from "../ui/SectionHeader";

export default function DashboardPage() {
  const { user } = useAuth();
  return (
    <article
      className="flex flex-col gap-4 p-4"
      aria-label="Panel de dashboard de administración del taller"
    >
      <SectionHeader
        title={`¡Bienvenido, ${user?.nombre ?? "Admin"}!`}
        subtitle="Panel de administración del taller"
        showButtons={false}
        breads={[
          {
            label: "Taller",
            href: "/",
            readonly: true,
          },
          {
            label: "Administrador",
            href: "/admin",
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
