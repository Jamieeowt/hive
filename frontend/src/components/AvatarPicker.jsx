import { AVATARS } from "../data/avatars";

// selectable avatar grid
export default function AvatarPicker({ value, onChange }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 font-manrope text-sm font-semibold text-[#423738]">
        Choose Your Beestie Avatar <span aria-hidden="true">*</span>
      </legend>

      <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
        {AVATARS.map((avatar) => {
          const selected = avatar.id === value;

          return (
            <label
              key={avatar.id}
              className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border-2 p-1.5 text-center transition-colors focus-within:ring-2 focus-within:ring-[#F4B315]/60 sm:p-2.5 ${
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
                className="h-11 w-11 rounded-full border border-[#D3AF85]/50 bg-[#FFFCF5] object-cover sm:h-14 sm:w-14"
              />
              <span className="font-manrope text-[11px] font-bold leading-tight text-[#423738] sm:text-xs">
                {avatar.label}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
