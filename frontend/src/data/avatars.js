import honeyBee from "../assets/avatars/honey-bee.png";
import pupIskolar from "../assets/avatars/pup-iskolar.png";
import nightOwl from "../assets/avatars/night-owl.png";
import earlyBird from "../assets/avatars/early-bird.png";
import coffeeFueled from "../assets/avatars/coffee-fueled.png";

// To add an avatar later: import the picture above, then add one line here.
export const AVATARS = [
  { id: "honey-bee", label: "Honey Bee", src: honeyBee },
  { id: "pup-iskolar", label: "PUP Iskolar", src: pupIskolar },
  { id: "night-owl", label: "Night Owl", src: nightOwl },
  { id: "early-bird", label: "Early Bird", src: earlyBird },
  { id: "coffee-fueled", label: "Coffee Fueled", src: coffeeFueled },
];

export const DEFAULT_AVATAR_ID = AVATARS[0].id;

// Falls back to the first avatar if an id is unknown.
export function getAvatarById(id) {
  return AVATARS.find((avatar) => avatar.id === id) ?? AVATARS[0];
}
