import CustomLink from "./Link";

export const TituloSeccion = ({
  text,
}: {
  text: string;
}) => (
  <h4 className="text-surface-400 w-full pb-1 border-b border-surface-500 text-left ">
    {text}
  </h4>
);

export const ItemDetalle = ({
  label,
  value,
  orientation = "horizontal",
}: {
  label: string;
  value: string | number | null | undefined;
  orientation?: "horizontal" | "vertical";
}) => (
  <div
    className={`flex ${orientation === "horizontal" ? "flex-row justify-between gap-4" : "flex-col justify-center gap-1"} items-start w-full`}
  >
    <small className="text-surface-400 text-left font-light shrink-0">
      {label}
    </small>
    <p className="text-right font-normal grow">
      {value ?? "N/A"}
    </p>
  </div>
);

export const ItemContenido = ({
  label,
  content,
  orientation = "horizontal",
}: {
  label: string;
  content: React.ReactNode;
  orientation?: "horizontal" | "vertical";
}) => (
  <div
    className={`flex ${orientation === "horizontal" ? "flex-row justify-between gap-4" : "flex-col justify-center gap-1"} items-start w-full`}
  >
    <small className="text-surface-400 text-left font-light shrink-0">
      {label}
    </small>
    {content}
  </div>
);
