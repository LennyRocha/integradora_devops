import {
  DynamicIcon,
  type IconName,
} from "lucide-react/dynamic";
import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "tertiary" | "cta";
  isWaiting?: boolean;
  fullWidth?: boolean;
  customWidth?: string;
  iconName?: IconName;
  size?: "small" | "medium" | "large";
  extraClassName?: string;
  iconButton?: boolean;
}
const Button: React.FC<ButtonProps> = ({
  children,
  variant = "primary",
  isWaiting = false,
  fullWidth = false,
  iconName = undefined,
  customWidth = "",
  size = "medium",
  extraClassName = "",
  iconButton = false,
  ...props
}) => {
  const Defclass = React.useMemo<string>(() => {
    switch (variant) {
      case "primary":
        return [
          "text-surface-400",
          "bg-transparent",
          "hover:text-surface-100",
          "active:bg-background-700",
          "border border-surface-700",
          "disabled:bg-background-700 disabled:text-gray-400 disabled:border-0",
        ].join(" ");
      case "secondary":
        return [
          "text-surface-300",
          "bg-transparent",
          "border border-surface-300 border-2",
          "active:border-surface-500",
          "active:text-surface-500",
          "hover:border-surface-400",
          "hover:text-surface-400",
          "disabled:text-surface-500",
          "disabled:border-surface-500",
        ].join(" ");
      case "tertiary":
        return [
          "text-surface-100",
          "hover:text-surface-200",
          "active:bg-background-800",
          "active:text-surface-300",
          "bg-transparent",
          "disabled:border-background-700 disabled:text-surface-500 disabled:border-0",
        ].join(" ");
      case "cta":
        return [
          "text-white",
          "hover:bg-primary-700",
          "active:bg-primary-800",
          "active:text-surface-300",
          "bg-primary-600",
          "disabled:bg-surface-400 disabled:text-white disabled:border-0",
        ].join(" ");
      default:
        return "";
    }
  }, [variant]);
  const sizeClass = React.useMemo(() => {
    switch (size) {
      case "small":
        return "h-[36px]";
      case "medium":
        return "h-[40px]";
      case "large":
        return "h-[44px]";
    }
  }, [size]);
  const iconSize = React.useMemo(() => {
    switch (size) {
      case "small":
        return 16;
      case "medium":
        return 18;
      case "large":
        return 20;
    }
  }, [size]);
  return (
    <button
      className={`cursor-pointer flex items-center justify-center gap-1 ${!iconButton && sizeClass} ${iconButton ? "p-2" : "px-6"} font-semibold rounded  hover:inset-shadow-2xl inset-shadow-gray-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600  transition duration-100 ease-in-out disabled:cursor-not-allowed disabled:opacity-70 ${fullWidth && "w-full"} ${customWidth === "" ? "w-auto" : customWidth} ${Defclass}  ${extraClassName}`}
      {...props}
      disabled={props.disabled || isWaiting}
      onClick={(event) => {
        if (isWaiting) return;
        props.onClick?.(event);
      }}
    >
      {isWaiting ? (
        <DynamicIcon
          name="loader-circle"
          size={iconSize}
          className="shrink-0 animate-spin"
        />
      ) : (
        <>
          {iconName && (
            <DynamicIcon
              name={iconName}
              size={iconSize}
              className="shrink-0"
            />
          )}
          {children}
        </>
      )}
    </button>
  );
};

export default Button;
