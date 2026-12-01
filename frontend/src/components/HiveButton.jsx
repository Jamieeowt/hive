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
}) {
  const isButton = Component === "button";

  return (
    <Component
      {...(isButton ? { type, disabled } : { to })}
      onClick={onClick}
      className={`
        flex h-12 items-center justify-center gap-2
        rounded-xl border border-[#B8750D]
        bg-linear-to-b from-[#FFF0A6] via-[#F4B315] to-[#E59312]
        px-5 font-manrope font-bold text-[#1A141A]
        shadow-[0_4px_0_#8E5915,0_6px_8px_rgba(80,45,0,0.20)]
        transition-all duration-200
        hover:-translate-y-0.5
        hover:bg-[#F4B315]
        hover:shadow-[0_5px_0_#8E5915,0_7px_10px_rgba(80,45,0,0.20)]
        active:translate-y-0.75
        active:shadow-[0_1px_0_#8E5915]
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-[#8E5915]
        focus-visible:ring-offset-2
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
