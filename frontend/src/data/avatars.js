import honeyBee from "../assets/avatars/honey-bee.PNG";
import pupIskolar from "../assets/avatars/pup-iskolar.PNG";
import nightOwl from "../assets/avatars/night-owl.PNG";
import earlyBird from "../assets/avatars/early-bird.PNG";
import coffeeFueled from "../assets/avatars/coffee-fueled.PNG";
import chillRoomie from "../assets/avatars/chill-roomie.PNG";
import studyBuddy from "../assets/avatars/study-buddy.PNG";
import goodVibes from "../assets/avatars/good-vibes.PNG";

export const AVATARS = [
  { id: "honey-bee", label: "Honey Bee", src: honeyBee },
  { id: "pup-iskolar", label: "PUP Iskolar", src: pupIskolar },
  { id: "night-owl", label: "Night Owl", src: nightOwl },
  { id: "early-bird", label: "Early Bird", src: earlyBird },
  { id: "coffee-fueled", label: "Coffee Fueled", src: coffeeFueled },
  { id: "chill-roomie", label: "Chill Roomie", src: chillRoomie },
  { id: "study-buddy", label: "Study Buddy", src: studyBuddy },
  { id: "good-vibes", label: "Good Vibes", src: goodVibes },
];

export const DEFAULT_AVATAR_ID = AVATARS[0].id;

// falls back to the first avatar if an id is unknown
export function getAvatarById(id) {
  return AVATARS.find((avatar) => avatar.id === id) ?? AVATARS[0];
}
