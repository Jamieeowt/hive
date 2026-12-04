import { AVATARS } from "../data/avatars";

// selectable 4x2 avatar grid
export default function AvatarPicker({ value, onChange, error = "" }) {
  return (
    <fieldset className="flex min-w-0 flex-col">
      <legend className="font-manrope text-sm font-semibold text-[#423738]">
        Choose Your Beestie Avatar <span aria-hidden="true">*</span>
      </legend>
      <p className="mt-0.5 mb-3 font-manrope text-xs text-[#5A5248]">
        Pick one of 8 Hive personas to represent your roommate card.
      </p>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-2.5">
        {AVATARS.map((avatar) => {
          const selected = avatar.id === value;

          return (
            <label
              key={avatar.id}
              className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border-2 p-2 text-center transition-colors focus-within:ring-2 focus-within:ring-[#F4B315]/60 sm:p-2.5 ${
                selected
                  ? "border-[#E59312] bg-[#FFF3D0] shadow-[0_2px_8px_rgba(229,147,18,0.18)]"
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
                className="h-12 w-12 rounded-full border border-[#D3AF85]/50 bg-[#FFFCF5] object-cover sm:h-13 sm:w-13"
              />
              <span className="font-manrope text-[11px] font-bold leading-tight text-[#423738] sm:text-xs">
                {avatar.label}
              </span>
            </label>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="mt-2 font-manrope text-xs text-red-600">
          {error}
        </p>
      )}
    </fieldset>
  );
}
