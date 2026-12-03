import { useEffect, useRef } from "react";
import bee from "../assets/bee.svg";

export default function BeeCursor() {
  const cursorRef = useRef(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const cursor = cursorRef.current;
    document.body.classList.add("bee-cursor-enabled");

    function moveCursor(e) {
      const target = e.target;
      if (!(target instanceof Element)) return;

      const label = target.closest("label");
      const linkedInput = label?.htmlFor
        ? document.getElementById(label.htmlFor)
        : null;

      const isText =
        target.closest(
          "textarea, [contenteditable='true'], input:not([type='file']):not([type='checkbox']):not([type='radio']):not([type='button']):not([type='submit'])",
        ) ||
        linkedInput?.matches(
          "textarea, input:not([type='file']):not([type='checkbox']):not([type='radio'])",
        );

      if (isText) {
        cursor.style.opacity = "0";
        return;
      }

      const isClickable = target.closest(
        "a, button, label, select, [role='button'], [role='link'], input[type='checkbox'], input[type='radio'], [tabindex]:not([tabindex='-1'])",
      );

      cursor.className = `bee-custom-cursor ${
        isClickable ? "bee-pointer" : "bee-default"
      }`;

      cursor.style.left = `${e.clientX}px`;
      cursor.style.top = `${e.clientY}px`;
      cursor.style.opacity = "1";
    }

    function hideCursor() {
      cursor.style.opacity = "0";
    }

    window.addEventListener("pointermove", moveCursor);
    window.addEventListener("blur", hideCursor);
    window.addEventListener("pointerleave", hideCursor);

    return () => {
      document.body.classList.remove("bee-cursor-enabled");
      window.removeEventListener("pointermove", moveCursor);
      window.removeEventListener("blur", hideCursor);
      window.removeEventListener("pointerleave", hideCursor);
    };
  }, []);

  return (
    <img
      ref={cursorRef}
      src={bee}
      alt=""
      aria-hidden="true"
      className="bee-custom-cursor"
    />
  );
}
