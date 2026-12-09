
import { Link } from "react-router-dom";
import { LockKeyhole, UserRoundPlus, ArrowLeft } from "lucide-react";
import { playButtonSound } from "../../utils/buttonSound";

export default function GuestRestricted() {
  return (
    <div className="flex w-full flex-1 items-center justify-center overflow-y-auto px-4 py-10 sm:px-6">
      <section className="w-full max-w-lg rounded-3xl border border-[#D3AF85] bg-[#FFFCF5] p-6 text-center shadow-lg sm:p-10">

        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#F4B315]/15">
          <LockKeyhole
            size={36}
            className="text-[#8E5915]"
            aria-hidden="true"
          />
        </div>

        <p className="mb-2 text-xs font-bold uppercase tracking-widest text-[#8E5915]">
          Guest Access
        </p>

        <h1 className="font-barlow text-3xl font-extrabold leading-tight text-[#1A141A] sm:text-4xl">
          Create an account to view the Hive.
        </h1>

        <p className="mx-auto mt-4 max-w-sm font-manrope text-sm leading-6 text-[#5A5248]">
          Sign up to view complete room details, connect with
          Keepers, and unlock more HIVE features.
        </p>

        <div className="mt-7 flex flex-col gap-3">

          <Link
            to="/signup"
            onClick={playButtonSound}
            className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#B8750D] bg-linear-to-b from-[#FFF0A6] via-[#F4B315] to-[#E59312] px-5 py-3 font-manrope text-sm font-bold text-[#1A141A] transition-all hover:brightness-105"
          >
            <UserRoundPlus size={18} aria-hidden="true" />
            Create Account
          </Link>

          <Link
            to="/"
            onClick={playButtonSound}
            className="flex min-h-12 items-center justify-center rounded-full border border-[#D3AF85] bg-[#FFF9E8] px-5 py-3 font-manrope text-sm font-bold text-[#8E5915] hover:bg-[#FFF3D0]"
          >
            Already have an account? Log In
          </Link>

          <Link
            to="/hives"
            onClick={playButtonSound}
            className="flex min-h-11 items-center justify-center gap-2 font-manrope text-sm font-semibold text-[#5A5248] hover:text-[#8E5915]"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Hives Hub
          </Link>

        </div>
      </section>
    </div>
  );
}
