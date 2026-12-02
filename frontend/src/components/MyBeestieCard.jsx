import Tag from "./Tag";
import { getAvatarById } from "../data/avatars";
import { formatPesoWhole } from "../utils/formatters";

// The logged-in person's own profile summary (mock session user)
export default function MyBeestieCard({ profile, user }) {
  const avatar = getAvatarById(profile.avatarId);
  const displayName = `${user.firstName} ${user.lastName.charAt(0)}.`;
  const isSharer = user.role === "keeper";

  return (
    <section
      aria-label="Your Beestie profile"
      className="mb-4 flex items-start gap-3 rounded-2xl border border-[#D3AF85]/40 bg-[#FFFCF5] p-3.5 shadow-[0_8px_24px_rgba(66,55,56,0.08)] sm:max-w-xl"
    >
      <img
        src={avatar.src}
        alt=""
        className="h-14 w-14 shrink-0 rounded-full border border-[#D3AF85]/50 bg-white object-cover"
      />

      <div className="min-w-0">
        <p className="wrap-break-word font-barlow text-lg font-bold leading-snug text-[#1A141A]">
          {displayName}{" "}
          <span className="font-manrope text-xs font-semibold text-[#5A5248]">
            (your profile)
          </span>
        </p>

        <p className="font-manrope text-sm font-bold text-[#C46F00]">
          {formatPesoWhole(profile.rentMin)} –{" "}
          {formatPesoWhole(profile.rentMax)}{" "}
          <span className="text-xs font-medium text-[#5A5248]">/ mo share</span>
        </p>

        <p className="font-manrope text-xs text-[#5A5248]">
          Prefers: {profile.preferredSex} roommate
        </p>

        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {isSharer && <Tag tone="honey">Has Sharer Room</Tag>}
          <Tag tone={profile.isPublic ? "green" : "gray"}>
            {profile.isPublic ? "Public" : "Private"}
          </Tag>
        </div>

        {!profile.isPublic && (
          <p className="mt-1.5 font-manrope text-xs text-[#5A5248]">
            Others can&apos;t see your profile in the hub. Edit it to make it
            public.
          </p>
        )}
      </div>
    </section>
  );
}
