import type { PageProps } from "../types/PageProps";
import SectionHeader from "../ui/SectionHeader";
import TableroCol from "../features/ordenes/components/TableroCol";
import "../css/tablero.css";
import { useNavigate } from "react-router-dom";
import apiProtected from "../api/ApiProtected";
import { useQuery } from "@tanstack/react-query";
import useDebounce from "../hooks/useDebounce";
import usePaginationSearch from "../hooks/usePaginationSearch";
import LoadingWrapper from "../ui/LoadingWrapper";
import AnimatedSection from "../ui/AnimatedSection";
import StateView from "../ui/StateView";
import type { FallaRed } from "../errors/FallaRed";
import { useAuth } from "../context/AuthProvider";

export default function OrdenesPage({
  bread,
}: Readonly<PageProps>) {
  const { user } = useAuth();
  const path =
    user?.rol === "recepcionista"
      ? "/recepcion"
      : "/admin";
  const navigate = useNavigate();
  //Paginación y búsqueda
  const { query, handleQueryChange } =
    usePaginationSearch();
  //Query para obtener las órdenes
  const debouncedQuery = useDebounce(query, 400);
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["ordenes", debouncedQuery],
    queryFn: () =>
      apiProtected
        .get("/ordenes/buscar", {
          params: {
            query:
              debouncedQuery.trim() === ""
                ? undefined
                : debouncedQuery.trim(),
          },
        })
        .then((res) => res.data),
    placeholderData: (previousData) => previousData,
  });
  //Renderizado de la pagina de órdenes
  if (isError)
    return (
      <StateView
        error={error as FallaRed}
        retryFunction={refetch}
      />
    );
  return (
    <LoadingWrapper loading={isLoading && !data}>
      <article
        className="flex flex-col gap-4 p-4 h-full"
        aria-label="Panel de órdenes de servicio"
      >
        <SectionHeader
          title="Órdenes de servicio"
          subtitle="Administra las órdenes de servicio del taller"
          breads={[
            {
              label: "Taller",
              href: "/",
              readonly: true,
            },
            bread,
            {
              label: "Órdenes",
              href: `${path}/ordenes`,
            },
          ]}
          mainButtonProps={{
            onClick() {
              void Promise.resolve(
                navigate(`${path}/ordenes/nueva`),
              );
            },
            text: "Nueva órden",
            icon: "plus",
          }}
        />
        <AnimatedSection className="flex snap-x snap-mandatory gap-4 overflow-x-auto md:grid md:grid-cols-4 md:overflow-visible h-full ">
          <TableroCol
            variant="recibidas"
            count={3}
          ></TableroCol>
          <TableroCol
            variant="pendientes"
            count={3}
          ></TableroCol>
          <TableroCol
            variant="revision"
            count={3}
          ></TableroCol>
          <TableroCol
            variant="listas"
            count={3}
          ></TableroCol>
        </AnimatedSection>

        {/* <div className="tkb-board bg-slate-950 px-4 py-10 font-sans text-slate-100 sm:px-6 sm:py-14">
        <div className="mx-auto max-w-6xl">
          <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-400">
                Sprint 14
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Product board
              </h2>
            </div>
            <p className="text-sm text-slate-400">
              Drag cards between columns or use the arrow
              buttons.
            </p>
          </header>
          <p
            className="sr-only"
            data-tkb-status
            role="status"
            aria-live="polite"
          ></p>

          <div className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 md:grid md:grid-cols-3 md:overflow-visible md:pb-0">
            <section
              className="tkb-column flex w-[85%] shrink-0 snap-start flex-col rounded-2xl bg-slate-900 p-3 ring-1 ring-white/5 sm:w-[60%] md:w-auto"
              data-tkb-column="To do"
              aria-labelledby="tkb-todo-title"
            >
              <div className="flex items-center justify-between px-2 pb-3 pt-1">
                <h3
                  id="tkb-todo-title"
                  className="flex items-center gap-2 text-sm font-semibold text-slate-200"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full bg-amber-400"
                    aria-hidden="true"
                  ></span>
                  To do
                </h3>
                <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-300">
                  <span data-tkb-count>3</span>
                  <span className="sr-only"> tasks</span>
                </span>
              </div>
              <ul
                className="tkb-list flex min-h-32 flex-1 flex-col gap-3 rounded-xl p-1 transition-colors motion-reduce:transition-none"
                role="list"
                data-tkb-list
              >
                <li
                  className="tkb-card cursor-grab rounded-xl border border-white/5 bg-slate-800 p-4 shadow-lg shadow-black/20 transition-shadow hover:border-white/10 motion-reduce:transition-none"
                  draggable="true"
                  data-tkb-card
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="rounded-md bg-fuchsia-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-fuchsia-300">
                      Design
                    </span>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-[11px] font-bold text-white">
                      <span className="sr-only">
                        Assigned to{" "}
                      </span>
                      AK
                    </span>
                  </div>
                  <h3
                    className="mt-3 text-sm font-semibold leading-snug text-slate-100"
                    data-tkb-title
                  >
                    Sketch onboarding screens
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Due Oct 24 · 3 subtasks
                  </p>
                  <div className="mt-4 flex justify-end gap-1.5">
                    <button
                      type="button"
                      data-tkb-move="-1"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-700/60 text-slate-300 transition-colors hover:bg-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:pointer-events-none disabled:opacity-30 motion-reduce:transition-none"
                    >
                      <span className="sr-only">
                        Move left
                      </span>
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M12 5l-5 5 5 5" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      data-tkb-move="1"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-700/60 text-slate-300 transition-colors hover:bg-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:pointer-events-none disabled:opacity-30 motion-reduce:transition-none"
                    >
                      <span className="sr-only">
                        Move right
                      </span>
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M8 5l5 5-5 5" />
                      </svg>
                    </button>
                  </div>
                </li>
                <li
                  className="tkb-card cursor-grab rounded-xl border border-white/5 bg-slate-800 p-4 shadow-lg shadow-black/20 transition-shadow hover:border-white/10 motion-reduce:transition-none"
                  draggable="true"
                  data-tkb-card
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="rounded-md bg-sky-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                      Research
                    </span>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-500 text-[11px] font-bold text-white">
                      <span className="sr-only">
                        Assigned to{" "}
                      </span>
                      MR
                    </span>
                  </div>
                  <h3
                    className="mt-3 text-sm font-semibold leading-snug text-slate-100"
                    data-tkb-title
                  >
                    Interview five trial users
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Due Oct 27 · 5 notes
                  </p>
                  <div className="mt-4 flex justify-end gap-1.5">
                    <button
                      type="button"
                      data-tkb-move="-1"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-700/60 text-slate-300 transition-colors hover:bg-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:pointer-events-none disabled:opacity-30 motion-reduce:transition-none"
                    >
                      <span className="sr-only">
                        Move left
                      </span>
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M12 5l-5 5 5 5" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      data-tkb-move="1"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-700/60 text-slate-300 transition-colors hover:bg-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:pointer-events-none disabled:opacity-30 motion-reduce:transition-none"
                    >
                      <span className="sr-only">
                        Move right
                      </span>
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M8 5l5 5-5 5" />
                      </svg>
                    </button>
                  </div>
                </li>
                <li
                  className="tkb-card cursor-grab rounded-xl border border-white/5 bg-slate-800 p-4 shadow-lg shadow-black/20 transition-shadow hover:border-white/10 motion-reduce:transition-none"
                  draggable="true"
                  data-tkb-card
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                      Backend
                    </span>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rose-500 text-[11px] font-bold text-white">
                      <span className="sr-only">
                        Assigned to{" "}
                      </span>
                      JL
                    </span>
                  </div>
                  <h3
                    className="mt-3 text-sm font-semibold leading-snug text-slate-100"
                    data-tkb-title
                  >
                    Add rate limits to the public API
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Due Nov 2 · 2 subtasks
                  </p>
                  <div className="mt-4 flex justify-end gap-1.5">
                    <button
                      type="button"
                      data-tkb-move="-1"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-700/60 text-slate-300 transition-colors hover:bg-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:pointer-events-none disabled:opacity-30 motion-reduce:transition-none"
                    >
                      <span className="sr-only">
                        Move left
                      </span>
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M12 5l-5 5 5 5" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      data-tkb-move="1"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-700/60 text-slate-300 transition-colors hover:bg-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:pointer-events-none disabled:opacity-30 motion-reduce:transition-none"
                    >
                      <span className="sr-only">
                        Move right
                      </span>
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M8 5l5 5-5 5" />
                      </svg>
                    </button>
                  </div>
                </li>
              </ul>
            </section>
            <section
              className="tkb-column flex w-[85%] shrink-0 snap-start flex-col rounded-2xl bg-slate-900 p-3 ring-1 ring-white/5 sm:w-[60%] md:w-auto"
              data-tkb-column="In progress"
              aria-labelledby="tkb-doing-title"
            >
              <div className="flex items-center justify-between px-2 pb-3 pt-1">
                <h3
                  id="tkb-doing-title"
                  className="flex items-center gap-2 text-sm font-semibold text-slate-200"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full bg-sky-400"
                    aria-hidden="true"
                  ></span>
                  In progress
                </h3>
                <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-300">
                  <span data-tkb-count>2</span>
                  <span className="sr-only"> tasks</span>
                </span>
              </div>
              <ul
                className="tkb-list flex min-h-32 flex-1 flex-col gap-3 rounded-xl p-1 transition-colors motion-reduce:transition-none"
                role="list"
                data-tkb-list
              >
                <li
                  className="tkb-card cursor-grab rounded-xl border border-white/5 bg-slate-800 p-4 shadow-lg shadow-black/20 transition-shadow hover:border-white/10 motion-reduce:transition-none"
                  draggable="true"
                  data-tkb-card
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                      Frontend
                    </span>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-500 text-[11px] font-bold text-white">
                      <span className="sr-only">
                        Assigned to{" "}
                      </span>
                      SN
                    </span>
                  </div>
                  <h3
                    className="mt-3 text-sm font-semibold leading-snug text-slate-100"
                    data-tkb-title
                  >
                    Build the settings page layout
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Due Oct 21 · 4 of 6 done
                  </p>
                  <div className="mt-4 flex justify-end gap-1.5">
                    <button
                      type="button"
                      data-tkb-move="-1"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-700/60 text-slate-300 transition-colors hover:bg-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:pointer-events-none disabled:opacity-30 motion-reduce:transition-none"
                    >
                      <span className="sr-only">
                        Move left
                      </span>
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M12 5l-5 5 5 5" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      data-tkb-move="1"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-700/60 text-slate-300 transition-colors hover:bg-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:pointer-events-none disabled:opacity-30 motion-reduce:transition-none"
                    >
                      <span className="sr-only">
                        Move right
                      </span>
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M8 5l5 5-5 5" />
                      </svg>
                    </button>
                  </div>
                </li>
                <li
                  className="tkb-card cursor-grab rounded-xl border border-white/5 bg-slate-800 p-4 shadow-lg shadow-black/20 transition-shadow hover:border-white/10 motion-reduce:transition-none"
                  draggable="true"
                  data-tkb-card
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="rounded-md bg-violet-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-violet-300">
                      Docs
                    </span>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-[11px] font-bold text-white">
                      <span className="sr-only">
                        Assigned to{" "}
                      </span>
                      AK
                    </span>
                  </div>
                  <h3
                    className="mt-3 text-sm font-semibold leading-snug text-slate-100"
                    data-tkb-title
                  >
                    Write the webhook setup guide
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Due Oct 22 · 1 comment
                  </p>
                  <div className="mt-4 flex justify-end gap-1.5">
                    <button
                      type="button"
                      data-tkb-move="-1"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-700/60 text-slate-300 transition-colors hover:bg-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:pointer-events-none disabled:opacity-30 motion-reduce:transition-none"
                    >
                      <span className="sr-only">
                        Move left
                      </span>
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M12 5l-5 5 5 5" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      data-tkb-move="1"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-700/60 text-slate-300 transition-colors hover:bg-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:pointer-events-none disabled:opacity-30 motion-reduce:transition-none"
                    >
                      <span className="sr-only">
                        Move right
                      </span>
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M8 5l5 5-5 5" />
                      </svg>
                    </button>
                  </div>
                </li>
              </ul>
            </section>
            <section
              className="tkb-column flex w-[85%] shrink-0 snap-start flex-col rounded-2xl bg-slate-900 p-3 ring-1 ring-white/5 sm:w-[60%] md:w-auto"
              data-tkb-column="Done"
              aria-labelledby="tkb-done-title"
            >
              <div className="flex items-center justify-between px-2 pb-3 pt-1">
                <h3
                  id="tkb-done-title"
                  className="flex items-center gap-2 text-sm font-semibold text-slate-200"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full bg-emerald-400"
                    aria-hidden="true"
                  ></span>
                  Done
                </h3>
                <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-300">
                  <span data-tkb-count>2</span>
                  <span className="sr-only"> tasks</span>
                </span>
              </div>
              <ul
                className="tkb-list flex min-h-32 flex-1 flex-col gap-3 rounded-xl p-1 transition-colors motion-reduce:transition-none"
                role="list"
                data-tkb-list
              >
                <li
                  className="tkb-card cursor-grab rounded-xl border border-white/5 bg-slate-800 p-4 shadow-lg shadow-black/20 transition-shadow hover:border-white/10 motion-reduce:transition-none"
                  draggable="true"
                  data-tkb-card
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                      Backend
                    </span>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rose-500 text-[11px] font-bold text-white">
                      <span className="sr-only">
                        Assigned to{" "}
                      </span>
                      JL
                    </span>
                  </div>
                  <h3
                    className="mt-3 text-sm font-semibold leading-snug text-slate-100"
                    data-tkb-title
                  >
                    Migrate sessions to the new store
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Finished Oct 14
                  </p>
                  <div className="mt-4 flex justify-end gap-1.5">
                    <button
                      type="button"
                      data-tkb-move="-1"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-700/60 text-slate-300 transition-colors hover:bg-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:pointer-events-none disabled:opacity-30 motion-reduce:transition-none"
                    >
                      <span className="sr-only">
                        Move left
                      </span>
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M12 5l-5 5 5 5" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      data-tkb-move="1"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-700/60 text-slate-300 transition-colors hover:bg-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:pointer-events-none disabled:opacity-30 motion-reduce:transition-none"
                    >
                      <span className="sr-only">
                        Move right
                      </span>
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M8 5l5 5-5 5" />
                      </svg>
                    </button>
                  </div>
                </li>
                <li
                  className="tkb-card cursor-grab rounded-xl border border-white/5 bg-slate-800 p-4 shadow-lg shadow-black/20 transition-shadow hover:border-white/10 motion-reduce:transition-none"
                  draggable="true"
                  data-tkb-card
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="rounded-md bg-fuchsia-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-fuchsia-300">
                      Design
                    </span>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-500 text-[11px] font-bold text-white">
                      <span className="sr-only">
                        Assigned to{" "}
                      </span>
                      MR
                    </span>
                  </div>
                  <h3
                    className="mt-3 text-sm font-semibold leading-snug text-slate-100"
                    data-tkb-title
                  >
                    Pick the new icon set
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Finished Oct 12
                  </p>
                  <div className="mt-4 flex justify-end gap-1.5">
                    <button
                      type="button"
                      data-tkb-move="-1"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-700/60 text-slate-300 transition-colors hover:bg-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:pointer-events-none disabled:opacity-30 motion-reduce:transition-none"
                    >
                      <span className="sr-only">
                        Move left
                      </span>
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M12 5l-5 5 5 5" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      data-tkb-move="1"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-700/60 text-slate-300 transition-colors hover:bg-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:pointer-events-none disabled:opacity-30 motion-reduce:transition-none"
                    >
                      <span className="sr-only">
                        Move right
                      </span>
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M8 5l5 5-5 5" />
                      </svg>
                    </button>
                  </div>
                </li>
              </ul>
            </section>
          </div>
        </div>
      </div> */}
      </article>
    </LoadingWrapper>
  );
}
