import { CustomSwitch, MediumInput } from "./Inputs";

type Props = {
  query: string;
  handleQueryChange: (value: string) => void;
  activeOnly: boolean;
  handleActiveOnlyChange: (value: boolean) => void;
  showSwitch?: boolean;
  switchText?: string;
  inputPlaceholder: string;
};

export default function TableHeader({
  query,
  handleQueryChange,
  activeOnly,
  handleActiveOnlyChange,
  showSwitch = true,
  switchText = "Solo activos",
  inputPlaceholder = "Buscar...",
}: Readonly<Props>) {
  return (
    <div
      className={`flex flex-col-reverse min-md:flex-row gap-2 w-full justify-center ${showSwitch ? "min-md:justify-between" : "min-md:justify-start"} items-center`}
    >
      <div className="max-w-md w-full">
        <MediumInput
          type="text"
          placeholder={inputPlaceholder}
          value={query}
          onChange={(e) =>
            handleQueryChange(e.target.value)
          }
          fullWidth
          icon={query ? "x" : "search"}
          {...(query
            ? {
                onIconPress: () => handleQueryChange(""),
              }
            : {})}
        />
      </div>
      {showSwitch && (
        <span className="text-surface-400 text-sm flex items-center gap-2 justify-center">
          <CustomSwitch
            checked={activeOnly}
            onChange={(e) =>
              handleActiveOnlyChange(e.target.checked)
            }
          />
          {switchText}
        </span>
      )}
    </div>
  );
}
