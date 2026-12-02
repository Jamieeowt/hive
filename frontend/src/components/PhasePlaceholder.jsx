// TEMPORARY – a simple "this page is not built yet" box.
// Each page stops using it when its real content is built.
// Delete this file after Phase 6.
export default function PhasePlaceholder({ phase, children }) {
  return (
    <section className="rounded-2xl border border-dashed border-[#D3AF85] bg-[#FFFCF5] p-6 text-center shadow-[0_8px_24px_rgba(66,55,56,0.06)] sm:p-10">
      <h2 className="font-barlow text-lg font-bold text-[#8E5915]">
        Coming soon {phase}
      </h2>

      <p className="mx-auto mt-2 max-w-md font-manrope text-sm leading-6 text-[#423738]">
        {children}
      </p>
    </section>
  );
}
