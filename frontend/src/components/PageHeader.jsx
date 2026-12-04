// Reusable page title block used at the top of every app page.
export default function PageHeader({ title, subtitle, actions, className = "" }) {
  return (
    <div
      className={`mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between ${className}`}
    >
      <div className="min-w-0">
        <h1 className="font-barlow text-2xl font-extrabold text-[#1A141A] sm:text-3xl">
          {title}
        </h1>

        {subtitle && (
          <p className="mt-1 font-manrope text-sm text-[#5A5248]">{subtitle}</p>
        )}
      </div>

      {actions && (
        <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>
      )}
    </div>
  );
}
