//   "primary" = the orange HIVE button
//   "danger"  = red, only for things like Report and Log out
const COLORS = {
  primary:
    "border-[#B8750D] bg-linear-to-b from-[#FFF0A6] via-[#F4B315] to-[#E59312] text-[#1A141A]",
  danger:
    "border-[#991B1B] bg-linear-to-b from-[#EF4444] via-[#DC2626] to-[#B91C1C] text-white",
};

// only used when raised={true} to make the button look 3D
const RAISED = {
  primary:
    "shadow-[0_4px_0_#8E5915,0_6px_8px_rgba(80,45,0,0.20)] hover:-translate-y-0.5 hover:shadow-[0_5px_0_#8E5915,0_7px_10px_rgba(80,45,0,0.20)] active:translate-y-0.75 active:shadow-[0_1px_0_#8E5915]",
  danger:
    "shadow-[0_4px_0_#7F1D1D,0_6px_8px_rgba(127,29,29,0.25)] hover:-translate-y-0.5 hover:shadow-[0_5px_0_#7F1D1D,0_7px_10px_rgba(127,29,29,0.25)] active:translate-y-0.75 active:shadow-[0_1px_0_#7F1D1D]",
};

// normal buttons with just the gradient and no shadow
const FLAT = "hover:brightness-105 active:brightness-95";

export default function HiveButton({
  children,
  type = "button",
  onClick,
  disabled = false,
  className = "",
  as: Component = "button",
  to,
  fullWidth = true,
  marginTop = true,
  variant = "primary",
  raised = false, // true = 3D look (only Login and Create Account buttons)
}) {
  const isButton = Component === "button";
  const kind = COLORS[variant] ? variant : "primary";

  return (
    <Component
      {...(isButton ? { type, disabled } : { to })}
      onClick={onClick}
      className={`
        flex h-12 items-center justify-center gap-2
        rounded-xl border
        px-5 font-manrope font-bold
        transition-all duration-200
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-[#8E5915]
        focus-visible:ring-offset-2
        ${COLORS[kind]}
        ${raised ? RAISED[kind] : FLAT}
        ${fullWidth ? "w-full" : ""}
        ${marginTop ? "mt-2" : ""}
        ${isButton && disabled ? "cursor-not-allowed opacity-60" : ""}
        ${className}
      `}
    >
      {children}
    </Component>
  );
}
