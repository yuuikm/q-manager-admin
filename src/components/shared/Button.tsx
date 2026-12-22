import React from "react";

export interface ButtonProps {
  children?: React.ReactNode;
  onClick?: (e?: React.MouseEvent<HTMLButtonElement>) => void;
  variant?: "primary" | "secondary" | "danger";
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  icon?: string;
}

const variantClasses = {
  primary: "admin-button-primary",
  secondary: "admin-button-secondary",
  danger: "admin-button-danger",
};

const Button: React.FC<ButtonProps> = ({
  children,
  onClick,
  variant = "primary",
  className = "",
  disabled = false,
  type = "button",
  icon,
}) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    className={`admin-button ${variantClasses[variant]} ${className}`.trim()}
  >
    {icon && <span className="material-symbols-outlined text-[18px]">{icon}</span>}
    {children}
  </button>
);

export default Button;
