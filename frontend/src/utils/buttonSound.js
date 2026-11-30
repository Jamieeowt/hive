import btnClickFX from "../assets/btnClickFX.mp3";

const buttonSound = new Audio(btnClickFX);

export function playButtonSound() {
  buttonSound.currentTime = 0;
  buttonSound.play().catch(() => {});
}
