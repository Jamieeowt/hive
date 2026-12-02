import { AVATARS } from "../data/avatars";

// selectable avatar grid
export default function AvatarPicker({ value, onChange }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 font-manrope text-sm font-semibold text-[#423738]">
        Choose Your Beestie Avatar <span aria-hidden="true">*</span>
      </legend>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-2.5">
        {AVATARS.map((avatar) => {
          const selected = avatar.id === value;

          return (
            <label
              key={avatar.id}
              className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border-2 p-2.5 text-center transition-colors focus-within:ring-2 focus-within:ring-[#F4B315]/60 ${
                selected
                  ? "border-[#E59312] bg-[#FFF3D0]"
                  : "border-[#D3AF85]/40 bg-white hover:border-[#D3AF85]"
              }`}
            >
              <input
                type="radio"
                name="beestie-avatar"
                value={avatar.id}
                checked={selected}
                onChange={() => onChange(avatar.id)}
                className="sr-only"
              />
              <img
                src={avatar.src}
                alt=""
                className="h-14 w-14 rounded-full border border-[#D3AF85]/50 bg-[#FFFCF5] object-cover"
              />
              <span className="font-manrope text-xs font-bold text-[#423738]">
                {avatar.label}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
