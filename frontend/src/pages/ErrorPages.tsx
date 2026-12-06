import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  CircleDot,
  Compass,
  Construction,
  ShieldAlert,
  Sparkles,
  Wrench,
} from "lucide-react";
import Button from "../ui/Button";
import React from "react";

function ErrorBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -left-36 -top-36 h-96 w-96 rounded-full border border-surface-800/70" />
      <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full border border-surface-800/60" />
      <div className="absolute -bottom-48 -right-32 h-136 w-136 rounded-full border border-surface-800/70" />
      <div className="absolute -bottom-24 -right-8 h-80 w-80 rounded-full border border-surface-800/60" />
      <div className="absolute inset-0 opacity-[0.12] bg-[linear-gradient(rgba(148,163,184,0.16)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.16)_1px,transparent_1px)] bg-size-[52px_52px] mask-[radial-gradient(ellipse_at_center,black,transparent_78%)]" />
    </div>
  );
}

function ErrorLayout({
  code,
  eyebrow,
  title,
  description,
  accent,
  children,
  visual,
}: Readonly<{
  code: string;
  eyebrow: string;
  title: string;
  description: string;
  accent: string;
  children?: ReactNode;
  visual: ReactNode;
}>) {
  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-background-950 px-5 py-12 text-left text-surface-200">
      <ErrorBackdrop />
      <div className="relative z-10 grid w-full max-w-5xl items-center gap-10 md:grid-cols-[1.05fr_0.95fr] md:gap-14">
        <section className="order-2 md:order-1">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-8 bg-primary-500" />
            <span className="text-xs font-bold uppercase tracking-[0.28em] text-primary-400">
              El Chino · Mecánica
            </span>
          </div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-surface-500">
            {eyebrow}
          </p>
          <h1 className="mb-4 max-w-xl text-4xl font-bold leading-tight text-surface-100 sm:text-5xl">
            {title}
          </h1>
          <p className="max-w-lg text-base leading-7 text-surface-400 sm:text-lg">
            {description}
          </p>
          {children}
          <div className="mt-10 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-surface-600">
            <CircleDot
              size={13}
              className="text-primary-500"
            />
            <span>Sistema de gestión del taller</span>
          </div>
        </section>

        <section className="relative order-1 flex min-h-65 items-center justify-center md:order-2 md:min-h-105">
          <div
            className={`absolute inset-5 rounded-full blur-3xl ${accent}`}
          />
          <div className="relative flex aspect-square w-full max-w-97.5 items-center justify-center rounded-full border border-surface-800/80 bg-background-900/80 shadow-[0_30px_100px_rgba(0,0,0,0.45)]">
            <div className="absolute inset-5 rounded-full border border-dashed border-surface-700/80" />
            <div className="absolute inset-12 rounded-full border border-surface-800" />
            <div className="absolute left-1/2 top-0 h-8 w-px -translate-x-1/2 bg-linear-to-b from-primary-500/80 to-transparent" />
            <div className="absolute bottom-0 left-1/2 h-8 w-px -translate-x-1/2 bg-linear-to-t from-primary-500/50 to-transparent" />
            <div className="absolute left-0 top-1/2 h-px w-8 -translate-y-1/2 bg-linear-to-r from-primary-500/50 to-transparent" />
            <div className="absolute right-0 top-1/2 h-px w-8 -translate-y-1/2 bg-linear-to-l from-primary-500/50 to-transparent" />
            <div className="relative z-10 flex flex-col items-center">
              {visual}
              <span className="mt-5 font-mono text-sm font-semibold tracking-[0.35em] text-surface-500">
                ERROR {code}
              </span>
            </div>
            <Sparkles
              className="absolute right-[18%] top-[19%] text-primary-400/70"
              size={18}
            />
            <span className="absolute bottom-[22%] left-[17%] h-2 w-2 rounded-full bg-primary-500 shadow-[0_0_18px_rgba(247,60,70,0.9)]" />
          </div>
        </section>
      </div>
    </main>
  );
}

export function ForbiddenPage() {
  const navigate = useNavigate();

  React.useEffect(() => {
    document.title = "Error 403 - El Chino · Mecánica";
  }, []);

  return (
    <ErrorLayout
      code="403"
      eyebrow="Acceso restringido"
      title="Esta zona no está en tu ruta."
      description="Tu cuenta no tiene permisos para entrar aquí. Si crees que deberías tener acceso, consulta con el administrador del taller."
      accent="bg-primary-600/10"
      visual={
        <div className="relative flex h-36 w-36 items-center justify-center rounded-[2.5rem] border border-primary-500/30 bg-primary-500/10 text-primary-400 shadow-[0_0_70px_rgba(247,60,70,0.12)]">
          <ShieldAlert size={76} strokeWidth={1.15} />
          <span className="absolute -right-3 -top-3 rounded-full border border-primary-500/30 bg-background-900 p-2 text-primary-400">
            <AlertTriangle size={18} />
          </span>
        </div>
      }
    >
      <Button
        variant="cta"
        size="large"
        onClick={() => navigate("/")}
        extraClassName="mt-8 min-w-44"
      >
        Volver al inicio <ArrowRight size={18} />
      </Button>
    </ErrorLayout>
  );
}

export function NotFoundPage() {
  React.useEffect(() => {
    document.title = "Error 404 - El Chino · Mecánica";
  }, []);
  return (
    <ErrorLayout
      code="404"
      eyebrow="Ruta no encontrada"
      title="Parece que tomaste una desviación."
      description="La página que buscas no existe o fue movida. No encontramos esta dirección en el mapa del taller."
      accent="bg-amber-500/10"
      visual={
        <div className="relative flex flex-col items-center">
          <div className="flex items-center gap-1 font-black leading-none tracking-[-0.09em] text-surface-100">
            <span className="text-8xl sm:text-9xl">4</span>
            <div className="relative mx-1 flex h-24 w-24 items-center justify-center rounded-full border-2 border-primary-500/70 bg-primary-500/10 text-primary-400 sm:h-28 sm:w-28">
              <Compass size={62} strokeWidth={1.2} />
              <span className="absolute h-2 w-2 rounded-full bg-primary-400 shadow-[0_0_18px_rgba(247,60,70,0.9)]" />
            </div>
            <span className="text-8xl sm:text-9xl">4</span>
          </div>
          <span className="mt-4 rounded-full border border-surface-700 bg-background-950/80 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.25em] text-surface-500">
            Fuera de ruta
          </span>
        </div>
      }
    />
  );
}

export function ServerErrorPage() {
  React.useEffect(() => {
    document.title = "Error 500 - El Chino · Mecánica";
  }, []);
  return (
    <ErrorLayout
      code="500"
      eyebrow="Falla inesperada"
      title="Algo se salió de ajuste."
      description="Tuvimos un problema al procesar tu solicitud. El equipo del taller ya necesita echarle un vistazo al sistema. Inténtalo de nuevo más tarde."
      accent="bg-primary-600/10"
      visual={
        <div className="relative flex h-36 w-36 items-center justify-center rounded-[2.5rem] border border-surface-700 bg-surface-900/80 text-primary-400 shadow-[0_0_70px_rgba(247,60,70,0.12)]">
          <Construction size={78} strokeWidth={1.1} />
          <span className="absolute -bottom-3 -right-3 rounded-full border border-surface-700 bg-background-900 p-3 text-surface-300">
            <Wrench size={22} />
          </span>
        </div>
      }
    />
  );
}
