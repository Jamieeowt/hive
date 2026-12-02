export default function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-[#D3AF85] bg-[#FFFCF5] px-6 py-10 text-center">
      {Icon && (
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F4B315]/20 text-[#8E5915]">
          <Icon size={24} aria-hidden="true" />
        </span>
      )}

      <h2 className="mt-3 font-barlow text-lg font-bold text-[#1A141A]">
        {title}
      </h2>

      {children && (
        <p className="mt-1 max-w-sm font-manrope text-sm leading-6 text-[#5A5248]">
          {children}
        </p>
      )}

      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
