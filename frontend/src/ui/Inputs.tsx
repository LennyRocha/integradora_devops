/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import {
  DynamicIcon,
  type IconName,
} from "lucide-react/dynamic";
import {
  AlertCircle,
  Check,
  ChevronDown,
} from "lucide-react";

type FieldSize = "small" | "medium" | "large";

const controlBase =
  "w-full rounded-md border bg-background-950 text-surface-100 placeholder:text-surface-500 " +
  "border-surface-700 transition-colors duration-150 " +
  "hover:border-surface-600 focus:outline-none focus-visible:border-primary-500 " +
  "focus-visible:ring-2 focus-visible:ring-primary-500/20 " +
  "disabled:cursor-not-allowed disabled:bg-background-800 disabled:text-surface-500 disabled:opacity-70 read-only:cursor-not-allowed read-only:opacity-50";

const sizeClasses: Record<FieldSize, string> = {
  small: "min-h-9 px-3 text-sm",
  medium: "min-h-11 px-3.5 text-sm",
  large: "min-h-12 px-4 text-base",
};

const errorClasses =
  "border-primary-500 hover:border-primary-400 focus-visible:border-primary-500 " +
  "focus-visible:ring-primary-500/20";

const labelClasses =
  "mb-1.5 block text-sm font-medium text-surface-200 text-left";
const helperClasses =
  "mt-1.5 text-xs leading-5 text-surface-500";

interface SharedFieldProps {
  label?: string;
  helperText?: string;
  errorMessage?: string;
  isError?: boolean;
  ErrorElement?: React.ReactNode;
  fullWidth?: boolean;
  isWaiting?: boolean;
  inpSize?: FieldSize;
}

interface InputProps
  extends
    Omit<
      React.InputHTMLAttributes<HTMLInputElement>,
      "size"
    >,
    SharedFieldProps {
  icon?: IconName;
  onIconPress?: () => void;
  useMinWidth?: boolean;
}

interface TextProps
  extends
    Omit<
      React.TextareaHTMLAttributes<HTMLTextAreaElement>,
      "size"
    >,
    SharedFieldProps {
  icon?: IconName;
  onIconPress?: () => void;
  resize?: "vertical" | "none" | "horizontal" | "both";
}

type Option = { label: string; value: string | number };

interface SelectProps extends SharedFieldProps {
  options: Option[];
  value?: string | number | null;
  onChange?: (value: string | number) => void;
  placeholder?: string;
  name?: string;
  id?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

type NativeInputProps =
  React.InputHTMLAttributes<HTMLInputElement>;

function FieldMessage({
  isError,
  errorMessage,
  helperText,
  ErrorElement,
}: Readonly<
  Pick<
    SharedFieldProps,
    | "isError"
    | "errorMessage"
    | "helperText"
    | "ErrorElement"
  >
>) {
  if (isError && ErrorElement) return <>{ErrorElement}</>;

  if (isError && errorMessage) {
    return (
      <p
        role="alert"
        className="mt-1.5 flex items-start gap-1.5 text-xs leading-5 text-primary-400"
      >
        <AlertCircle
          size={15}
          className="mt-0.5 shrink-0"
        />
        <span>{errorMessage}</span>
      </p>
    );
  }

  return helperText ? (
    <p className={helperClasses}>{helperText}</p>
  ) : null;
}

function FieldShell({
  children,
  label,
  id,
  fullWidth = false,
  useMinWidth = false,
  isError,
  errorMessage,
  helperText,
  ErrorElement,
  required,
  count,
  maxLength,
}: Readonly<{
  children: React.ReactNode;
  label?: string;
  id?: string;
  fullWidth?: boolean;
  useMinWidth?: boolean;
  isError?: boolean;
  errorMessage?: string;
  helperText?: string;
  ErrorElement?: React.ReactNode;
  count?: number;
  maxLength?: number;
  required?: boolean;
}>) {
  return (
    <div
      className={`${fullWidth ? "w-full" : "w-auto"} ${useMinWidth ? "min-w-55" : ""}`}
    >
      {label && (
        <label htmlFor={id} className={labelClasses}>
          {label}{" "}
          {required && (
            <span className="text-primary-600">*</span>
          )}
        </label>
      )}
      {children}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <FieldMessage
            isError={isError}
            errorMessage={errorMessage}
            helperText={helperText}
            ErrorElement={ErrorElement}
          />
        </div>
        {typeof maxLength === "number" && (
          <span className="mt-1.5 shrink-0 text-xs tabular-nums text-surface-500">
            {count ?? 0}/{maxLength}
          </span>
        )}
      </div>
    </div>
  );
}

function InputField({
  label,
  helperText,
  errorMessage,
  isError = false,
  ErrorElement,
  fullWidth = false,
  isWaiting = false,
  inpSize = "medium",
  icon,
  onIconPress,
  useMinWidth = false,
  className = "",
  value,
  defaultValue,
  onChange,
  maxLength,
  disabled,
  id,
  placeholder,
  ...props
}: Readonly<InputProps>) {
  const [length, setLength] = React.useState(
    String(value ?? defaultValue ?? "").length,
  );
  const displayedLength =
    value !== undefined
      ? String(value ?? "").length
      : length;

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    if (value === undefined)
      setLength(event.target.value.length);
    onChange?.(event);
  };

  const buttonOrIcon = onIconPress ? (
    <button
      type="button"
      onClick={onIconPress}
      disabled={disabled}
      aria-label="Acción del campo"
      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-surface-400 hover:bg-background-800 hover:text-surface-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
    >
      <DynamicIcon name={icon!} size={24} />
    </button>
  ) : (
    <DynamicIcon
      name={icon!}
      size={24}
      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-surface-400"
    />
  );

  return (
    <FieldShell
      label={label}
      id={id}
      fullWidth={fullWidth}
      useMinWidth={useMinWidth}
      isError={isError}
      errorMessage={errorMessage}
      helperText={helperText}
      ErrorElement={ErrorElement}
      count={displayedLength}
      maxLength={maxLength}
      required={props.required}
    >
      <div className="relative">
        <input
          {...props}
          id={id}
          value={value}
          defaultValue={defaultValue}
          maxLength={maxLength}
          disabled={disabled || isWaiting}
          onChange={handleChange}
          aria-invalid={isError || undefined}
          aria-describedby={
            isError ? `${id ?? "field"}-error` : undefined
          }
          className={`${controlBase} ${sizeClasses[inpSize]} ${icon ? "pr-10" : ""} ${isError ? errorClasses : ""} ${className}`}
          placeholder={placeholder}
        />
        {isWaiting ? (
          <DynamicIcon
            name="loader-circle"
            size={18}
            className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-surface-400"
          />
        ) : (
          icon && buttonOrIcon
        )}
      </div>
    </FieldShell>
  );
}

// Compatibility exports: all three use the same visual system and differ only in height.
export const LargeInput: React.FC<InputProps> = (props) => (
  <InputField
    {...props}
    inpSize={props.inpSize ?? "large"}
  />
);
export const MediumInput: React.FC<InputProps> = (
  props,
) => (
  <InputField
    {...props}
    inpSize={props.inpSize ?? "medium"}
  />
);
export const SmallInput: React.FC<InputProps> = (props) => (
  <InputField
    {...props}
    inpSize={props.inpSize ?? "small"}
  />
);

export const CustomTextArea: React.FC<TextProps> = ({
  label,
  helperText,
  errorMessage,
  isError = false,
  ErrorElement,
  fullWidth = false,
  isWaiting = false,
  inpSize = "medium",
  icon,
  resize = "vertical",
  className = "",
  value,
  defaultValue,
  onChange,
  maxLength,
  disabled,
  required,
  id,
  ...props
}) => {
  const [length, setLength] = React.useState(
    String(value ?? defaultValue ?? "").length,
  );

  const displayedLength =
    value !== undefined
      ? String(value ?? "").length
      : length;

  const handleChange = (
    event: React.ChangeEvent<HTMLTextAreaElement>,
  ) => {
    if (value === undefined)
      setLength(event.target.value.length);
    onChange?.(event);
  };

  const classPerSize =
    inpSize === "small"
      ? "min-h-28"
      : inpSize === "medium"
        ? "min-h-40"
        : "min-h-52";

  const resizeClass =
    resize === "none"
      ? "resize-none"
      : resize === "both"
        ? "resize"
        : `resize-${resize}`;

  return (
    <FieldShell
      label={label}
      id={id}
      fullWidth={fullWidth}
      isError={isError}
      errorMessage={errorMessage}
      helperText={helperText}
      ErrorElement={ErrorElement}
      count={displayedLength}
      maxLength={maxLength}
      required={required}
    >
      <div className="relative">
        <textarea
          {...props}
          id={id}
          value={value}
          defaultValue={defaultValue}
          maxLength={maxLength}
          disabled={disabled || isWaiting}
          onChange={handleChange}
          aria-invalid={isError || undefined}
          className={`${controlBase} ${classPerSize} p-3.5 ${icon ? "pr-10" : ""} ${resizeClass} ${isError ? errorClasses : ""} ${className}`}
        />
        {isWaiting ? (
          <DynamicIcon
            name="loader-circle"
            size={17}
            className="absolute right-3 top-3 animate-spin text-surface-400"
          />
        ) : (
          icon && (
            <DynamicIcon
              name={icon}
              size={17}
              className="pointer-events-none absolute right-3 top-3 text-surface-400"
            />
          )
        )}
      </div>
    </FieldShell>
  );
};

export const CustomSelect: React.FC<SelectProps> = ({
  options,
  value,
  onChange,
  placeholder = "Seleccionar...",
  label,
  isError = false,
  helperText,
  errorMessage,
  ErrorElement,
  inpSize = "medium",
  fullWidth = false,
  isWaiting = false,
  disabled = false,
  required,
  id,
  name,
  className = "",
  ...props
}) => {
  return (
    <FieldShell
      label={label}
      id={id}
      fullWidth={fullWidth}
      isError={isError}
      errorMessage={errorMessage}
      helperText={helperText}
      ErrorElement={ErrorElement}
      required={required}
    >
      <div className="relative">
        <select
          id={id}
          name={name}
          value={value ?? ""}
          required={required}
          disabled={disabled || isWaiting}
          aria-invalid={isError || undefined}
          onChange={(event) => {
            const selected = options.find(
              (option) =>
                String(option.value) === event.target.value,
            );
            if (selected) onChange?.(selected.value);
          }}
          className={`${controlBase} ${sizeClasses[inpSize]} appearance-none pr-10 ${isError ? errorClasses : ""} ${className}`}
          {...props}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option
              key={option.value}
              value={String(option.value)}
              className="bg-background-800 text-surface-100"
            >
              {option.label}
            </option>
          ))}
        </select>
        {isWaiting ? (
          <DynamicIcon
            name="loader-circle"
            size={17}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-surface-400"
          />
        ) : (
          <ChevronDown
            size={17}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-surface-400"
          />
        )}
      </div>
    </FieldShell>
  );
};

export const CustomCheckBox: React.FC<NativeInputProps> = ({
  children,
  checked,
  defaultChecked,
  className = "",
  ...props
}) => (
  <label
    className={`inline-flex cursor-pointer select-none items-center gap-2.5 ${props.disabled ? "cursor-not-allowed opacity-60" : ""}`}
  >
    <input
      {...props}
      type="checkbox"
      checked={checked}
      defaultChecked={defaultChecked}
      className={`peer sr-only ${className}`}
    />
    <span className="flex size-5 shrink-0 items-center justify-center rounded border border-surface-700 hover:border-surface-600 bg-background-950 text-transparent transition peer-checked:border-primary-600 peer-checked:bg-primary-600 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-primary-500/30">
      <Check size={14} strokeWidth={3} />
    </span>
    {children && (
      <span className="text-sm text-surface-200">
        {children}
      </span>
    )}
  </label>
);

export const CustomRadioButton: React.FC<
  NativeInputProps
> = ({
  children,
  checked,
  defaultChecked,
  className = "",
  ...props
}) => (
  <label
    className={`inline-flex cursor-pointer select-none items-center gap-2.5 ${props.disabled ? "cursor-not-allowed opacity-60" : ""}`}
  >
    <input
      {...props}
      type="radio"
      checked={checked}
      defaultChecked={defaultChecked}
      className={`peer sr-only ${className}`}
    />
    <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-surface-700 hover:border-surface-600 bg-background-950 transition peer-checked:border-primary-600 peer-checked:hover:border-primary-500 peer-focus-visible:ring-2 peer-focus-visible:ring-primary-500/30">
      <span
        className={`size-3 rounded-full bg-primary-600 transition-transform ${checked ? "scale-100" : "scale-0"}`}
      />
    </span>
    {children && (
      <span className="text-sm text-surface-200">
        {children}
      </span>
    )}
  </label>
);

export const CustomSwitch: React.FC<NativeInputProps> = ({
  checked,
  defaultChecked,
  className = "",
  ...props
}) => (
  <label
    className={`relative inline-flex items-center ${props.disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
  >
    <input
      {...props}
      type="checkbox"
      role="switch"
      checked={checked}
      defaultChecked={defaultChecked}
      className={`peer sr-only ${className}`}
    />
    <span className="h-6 w-11 rounded-full border border-surface-700 hover:border-surface-600 bg-background-950-800 transition peer-checked:border-primary-600 peer-checked:bg-primary-600 peer-focus-visible:ring-2 peer-focus-visible:ring-primary-500/30" />
    <span className="pointer-events-none absolute left-1 size-4 rounded-full bg-surface-300 shadow-sm transition-transform peer-checked:translate-x-5 peer-checked:bg-white" />
  </label>
);

type FieldErrorsProps = {
  name: string;
  errors: Record<string, any>;
};

export const FieldErrors = ({
  errors = {},
  name = "",
}: Readonly<FieldErrorsProps>) => {
  const fieldError = errors[name];
  if (!fieldError) return null;

  const messages = fieldError.types
    ? Object.values(fieldError.types)
    : [fieldError.message];

  return (
    <ul
      role="alert"
      className="mt-1.5 space-y-1 text-xs text-primary-400"
    >
      {messages.filter(Boolean).map((message, index) => (
        <li
          key={`${name}-${index}`}
          className="flex items-start gap-1.5"
        >
          <AlertCircle
            size={14}
            className="mt-0.5 shrink-0"
          />
          <span>{String(message)}</span>
        </li>
      ))}
    </ul>
  );
};
