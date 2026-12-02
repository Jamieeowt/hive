import { useId } from "react";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import HiveButton from "./HiveButton";
import { useSession } from "../context/session";
import { playButtonSound } from "../utils/buttonSound";

// Shown in place of a feature that needs a verified account.
//   feature  - name of the locked feature, e.g. "Messages"
//   children - optional extra sentence under the main text
//   compact  - smaller version used inside cards
export default function VerificationLock({
  feature,
  children,
  compact = false,
}) {
  const { user } = useSession();
  const titleId = useId();
  const Heading = compact ? "h3" : "h2";

  const documentName =
    user.role === "keeper" ? "valid ID" : "PUP COR or Student ID";

  return (
    <section
      aria-labelledby={titleId}
      className={`rounded-2xl border border-dashed border-[#D3AF85] bg-[#FFFCF5] text-center shadow-[0_8px_24px_rgba(66,55,56,0.06)] ${
        compact ? "p-4 sm:p-5" : "p-6 sm:p-10"
      }`}
    >
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F4B315]/20 text-[#8E5915]">
        <Lock size={24} aria-hidden="true" />
      </span>

      <Heading
        id={titleId}
        className="mt-3 font-barlow text-lg font-bold text-[#1A141A]"
      >
        Account verification required
      </Heading>

      <p className="mx-auto mt-2 max-w-md font-manrope text-sm leading-6 text-[#423738]">
        {feature} will be available once your {documentName} has been reviewed
        and approved.
      </p>

      {children && (
        <p className="mx-auto mt-1 max-w-md font-manrope text-sm leading-6 text-[#5A5248]">
          {children}
        </p>
      )}

      <div className="mt-5 flex justify-center">
        <HiveButton
          as={Link}
          to="/settings"
          onClick={playButtonSound}
          fullWidth={false}
          marginTop={false}
        >
          Go to Settings
          <span className="text-xl">→</span>
        </HiveButton>
      </div>
    </section>
  );
}
