import { type LucideProps } from "lucide-react";
import React, { useMemo } from "react";
import type { IconType } from "react-icons";

export const BTN_TYPE = {
  primary: "primary",
  secondary: "secondary",
  outline: "outline",
  ghost: "ghost",
  danger: "danger",
  success: "success",
} as const;

export type ButtonVariant = keyof typeof BTN_TYPE;
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  id?: string;
  handleOnClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  handleOnKeyDown?: (e: React.KeyboardEvent<HTMLButtonElement>) => void;
  className?: string;
  icon?: React.ForwardRefExoticComponent<Omit<LucideProps, "ref"> & React.RefAttributes<SVGSVGElement>> | IconType;
  iconPosition?: "left" | "right";
  iconClass?: string;
  btnType?: "button" | "submit" | "reset";
  children?: React.ReactNode;
  disabled?: boolean;
  isLoading?: boolean;
  loadingText?: string;
  fullWidth?: boolean;
  fullHeight?: boolean;
  rounded?: boolean;
  autoFocus?: boolean;
  disabledTooltip?: string;
}

const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "md",
  id,
  handleOnClick = () => { },
  handleOnKeyDown = () => { },
  className = "",
  icon,
  iconPosition = "left",
  iconClass = "",
  btnType = "submit",
  children,
  disabled = false,
  isLoading = false,
  loadingText,
  fullWidth = false,
  fullHeight = false,
  rounded = false,
  autoFocus = false,
  disabledTooltip = "Please fill all required fields.",
  ...rest
}) => {
  const isDisabled = disabled || isLoading;
  const roundedClass = rounded ? "!rounded-full" : "";
  const Icon = icon;

  const variantStyles = useMemo(() => {
    switch (variant) {
      case "primary":
        return "bg-linear-to-br bg-[#1E1E2F] hover:bg-[#181829] focus-visible:ring-2 text-white focus-visible:ring-[#00bcd4]/70";
      case "secondary":
        return "bg-[#3F4463] text-white border border-[#A1A8CC] hover:bg-[#27293D] active:bg-[#2C2F47] focus-visible:ring-2 focus-visible:ring-[#626894]/50";
      case "outline":
        return "border border-[#CBD5E1] hover:border-[#60A5FA] active:border-[#3B82F6] focus-visible:border-[#3B82F6] focus-visible:ring-4 focus-visible:ring-[#3B82F6]/20";
      case "ghost":
        return "bg-transparent text-gray-600 border border-transparent focus-visible:ring-2 focus-visible:ring-gray-400/50";
      case "danger":
        return "bg-red-500 text-white border border-red-500 hover:bg-red-600 active:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-500/50";
      case "success":
        return "bg-green-500 text-white border border-green-500 hover:bg-green-600 active:bg-green-700 focus-visible:ring-2 focus-visible:ring-green-500/50";
      default:
        return "bg-[#00bcd4] text-white border border-[#00bcd4] hover:bg-[#00a5bb] active:bg-[#0097a7] focus-visible:ring-2 focus-visible:ring-[#00bcd4]/50";
    }
  }, [variant]);

  const sizeStyles = useMemo(() => {
    switch (size) {
      case "sm":
        return "px-3 py-1.5 text-xs rounded-md gap-1.5";
      case "md":
        return "px-5 py-2.5 text-sm rounded-lg gap-2";
      case "lg":
        return "px-7 py-3.5 text-base rounded-lg gap-2.5";
      default:
        return "px-5 py-2.5 text-sm rounded-lg gap-2";
    }
  }, [size]);

  const spinnerSize = useMemo(() => {
    switch (size) {
      case "sm":
        return "h-3.5 w-3.5 border-[1.5px]";
      case "md":
        return "h-4 w-4 border-2";
      case "lg":
        return "h-5 w-5 border-2";
      default:
        return "h-4 w-4 border-2";
    }
  }, [size]);

  return (
    <button
      type={btnType}
      id={id}
      disabled={isDisabled}
      className={`
        inline-flex items-center justify-center font-semibold tracking-wide uppercase group
        transition-all duration-200 ease-in-out outline-none
        ${sizeStyles}
        ${variantStyles}
        ${fullWidth ? "w-full" : ""}
        ${fullHeight ? "h-full" : ""}
        ${isDisabled ? "opacity-50 cursor-not-allowed pointer-events-none" : "cursor-pointer"}
        ${roundedClass}
        ${className}
      `}
      onClick={handleOnClick}
      onKeyDown={handleOnKeyDown}
      autoFocus={autoFocus}
      title={isDisabled && !isLoading ? disabledTooltip : undefined}
      {...rest}
    >
      {isLoading ? (
        <>
          <div
            className={`animate-spin ${spinnerSize} border-current border-t-transparent rounded-full`}
          />
          {loadingText && <span>{loadingText}</span>}
        </>
      ) : (
        <>
          {Icon && iconPosition === "left" && (
            <Icon className={`${iconClass} mr-2`} size={18} />
          )}
          {children}
          {Icon && iconPosition === "right" && (
            <Icon className={`${iconClass} ml-2`} size={18} />
          )}
        </>
      )}
    </button>
  );
};

export default Button;
