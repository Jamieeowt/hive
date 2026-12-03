import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import bee from "../assets/bee.svg";
import honeycombBg from "../assets/honeycomb-bg.jpg";
import HiveButton from "../components/HiveButton";
import { playButtonSound } from "../utils/buttonSound";

// error page shown for any address that does not exist, like /randomadress
export default function NotFound() {
  return (
    <div className="relative flex min-h-svh items-center justify-center overflow-x-hidden bg-[#FFF9E8] px-4 py-10 font-manrope text-[#1A141A]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage: `url("${honeycombBg}")`,
          backgroundRepeat: "repeat-y",
          backgroundSize: "100% auto",
          backgroundPosition: "top center",
          opacity: 0.13,
        }}
      />

      <main className="relative z-10 w-full max-w-md">
        <section className="rounded-2xl border border-[#D3AF85]/40 bg-[#FFFCF5] p-6 text-center shadow-[0_8px_24px_rgba(66,55,56,0.08)] sm:p-10">
          <img
            src={bee}
            alt=""
            aria-hidden="true"
            className="mx-auto h-14 w-14 animate-[beeFlying4_6s_ease-in-out_infinite]"
          />

          <p className="mt-3 font-barlow text-5xl font-extrabold text-[#C46F00]">
            404
          </p>

          <h1 className="mt-1 flex items-center justify-center gap-2 font-barlow text-xl font-bold text-[#1A141A] sm:text-2xl">
            <Search size={20} aria-hidden="true" />
            Page not found
          </h1>

          <p className="mx-auto mt-2 max-w-sm font-manrope text-sm leading-6 text-[#5A5248]">
            Oops! This bee flew to the wrong hive. The page may have moved or
            the link may be incorrect.
          </p>

          <div className="mt-6 flex flex-col items-center justify-center gap-2 sm:flex-row">
            <HiveButton
              as={Link}
              to="/hives"
              onClick={playButtonSound}
              fullWidth={false}
              marginTop={false}
            >
              Back to Hives Hub
              <span className="text-xl">→</span>
            </HiveButton>

            <Link
              to="/"
              onClick={playButtonSound}
              className="flex h-12 items-center justify-center rounded-xl border border-[#D3AF85] px-5 font-manrope font-bold text-[#423738] transition-colors hover:bg-[#FFF3D0] hover:text-[#8E5915]"
            >
              Go to Login
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
