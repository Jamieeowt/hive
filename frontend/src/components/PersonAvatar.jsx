// Round picture for a person: their Beestie avatar if they have one,
// otherwise an emoji or their initials.
//
// The PNG avatars are read from src/assets/avatars/ by file name
// (honey-bee.png, night-owl.png, ...). A missing file falls back to an emoji,
// so avatars you have not added yet still look fine.
const AVATAR_IMAGES = import.meta.glob("../assets/avatars/*.png", {
  eager: true,
  import: "default",
});

const AVATAR_EMOJI = {
  "honey-bee": "🐝",
  "pup-iskolar": "🎓",
  "night-owl": "🦉",
  "early-bird": "🐥",
  "coffee-fueled": "☕",
  "study-buddy": "📚",
  "chill-roomie": "🐱",
  "good-vibes": "🌻",
};

function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

export default function PersonAvatar({ avatarKey, name, size = 44 }) {
  const image = avatarKey
    ? AVATAR_IMAGES[`../assets/avatars/${avatarKey}.png`]
    : null;
  const emoji = avatarKey ? AVATAR_EMOJI[avatarKey] : null;

  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.45 }}
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#E59312]/60 bg-[#FFF3D0] font-manrope font-bold text-[#8E5915]"
    >
      {image ? (
        <img src={image} alt="" className="h-full w-full object-cover" />
      ) : (
        emoji || getInitials(name)
      )}
    </span>
  );
}
