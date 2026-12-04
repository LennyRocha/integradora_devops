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
}: {
  label: string;
  value: string | number | null | undefined;
}) => (
  <div className="flex flex-col gap-1 items-start justify-center w-full">
    <small className="text-surface-400 text-left font-light">
      {label}
    </small>
    <h6 className="text-left font-normal">
      {value ?? "N/A"}
    </h6>
  </div>
);

export const ItemContenido = ({
  label,
  content,
  onClick,
  buttonText = "Ver más",
}: {
  label: string;
  content: React.ReactNode;
  onClick?: () => void;
  buttonText?: string;
}) => (
  <div className="flex flex-col gap-1 items-start justify-center w-full">
    <div className="w-full flex gap-2 items-center justify-between">
      <small className="text-surface-400 text-left font-light">
        {label}
      </small>
      {onClick && (
        <CustomLink
          onClick={onClick}
          to={""}
          disabled={false}
        >
          {buttonText}
        </CustomLink>
      )}
    </div>
    {content}
  </div>
);
