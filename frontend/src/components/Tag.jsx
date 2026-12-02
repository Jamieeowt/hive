// Small rounded label (Sharer, Condominium, Verified Keeper, Available...).
const TONES = {
  honey: "bg-[#F4B315]/25 text-[#70420F]",
  brown: "bg-[#8E5915]/15 text-[#70420F]",
  beige: "bg-[#D3AF85]/30 text-[#423738]",
  green: "bg-[#4BB543]/15 text-[#1F6B1A]",
  gray: "bg-[#423738]/10 text-[#423738]",
  red: "bg-red-100 text-red-800",
};

export default function Tag({ tone = "beige", children }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 font-manrope text-xs font-bold ${TONES[tone] ?? TONES.beige}`}
    >
      {children}
    </span>
  );
}
