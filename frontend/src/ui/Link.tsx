import { Link, type LinkProps } from "react-router-dom";
import type { ReactNode } from "react";

type CustomLinkProps = LinkProps & {
  children?: ReactNode;
  classN?: string;
  disabled: boolean;
  onClick?: (
    event: React.MouseEvent<HTMLAnchorElement, MouseEvent>,
  ) => void;
  readonly?: boolean;
};

export default function CustomLink({
  children,
  disabled = false,
  classN = "",
  onClick,
  readonly = false,
  ...props
}: CustomLinkProps) {
  return (
    <Link
      {...props}
      className={`${classN}${readonly || disabled ? " pointer-events-none" : ""} flex gap-2 transition duration-300 ease-in-out ${disabled ? "text-surface-500" : "text-surface-300"} hover:underline hover:text-surface-400`}
      aria-disabled={disabled}
      aria-readonly={readonly}
      onClick={(e) => {
        if (disabled || readonly) {
          e.preventDefault();
        }
        onClick?.(e);
      }}
    >
      {children}
    </Link>
  );
}
