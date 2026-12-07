
import { Link } from "react-router-dom";
import {
  UserRound,
  Lock,
  LogIn,
  Settings as SettingsIcon,
  ShieldCheck,
} from "lucide-react";
import { playButtonSound } from "../../utils/buttonSound";

const restrictedSettings = [
  {
    label: "Personal Information",
    description: "Create an account to manage your profile.",
    icon: UserRound,
  },
  {
    label: "Account Security",
    description: "Available to registered users only.",
    icon: ShieldCheck,
  },
  {
    label: "Account Preferences",
    description: "Account preferences cannot be edited by guests.",
    icon: SettingsIcon,
  },
];

export default function GuestSettings() {
  return (
    <div className="w-full min-w-0 flex-1 overflow-y-auto font-manrope text-[#1A141A]">
      <header className="border-b border-[#D3AF85]/40 bg-[#FFFCF5] px-5 py-5 sm:px-8">
        <h1 className="font-barlow text-3xl font-extrabold">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[#5A5248]">
          Manage your HIVE account.
        </p>
      </header>

      <div className="mx-auto max-w-3xl p-4 sm:p-6">
        <section className="overflow-hidden rounded-2xl border border-[#D3AF85] bg-[#FFFCF5] shadow-sm">
          <div className="flex items-center gap-4 border-b border-[#D3AF85]/40 p-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#F4B315]/15">
              <UserRound
                size={30}
                className="text-[#8E5915]"
                aria-hidden="true"
              />
            </div>

            <div>
              <h2 className="font-barlow text-2xl font-bold">
                Guest User
              </h2>
              <p className="text-sm text-[#5A5248]">
                Limited account access
              </p>
            </div>
          </div>

          <div className="space-y-3 p-4 sm:p-6">
            <div className="rounded-xl border border-[#D3AF85]/50 bg-[#FFF3D0] p-4 text-sm leading-6 text-[#8E5915]">
              You are currently browsing HIVE as a guest.
              Account settings cannot be edited until you
              create an account.
            </div>

            {restrictedSettings.map(
              ({ label, description, icon: Icon }) => (
                <div
                  key={label}
                  className="flex items-center gap-3 rounded-xl border border-[#D3AF85]/40 bg-[#FFF9E8] p-4"
                >
                  <Icon
                    size={20}
                    className="shrink-0 text-[#9B8D7A]"
                    aria-hidden="true"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[#5A5248]">
                      {label}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[#5A5248]">
                      {description}
                    </p>
                  </div>

                  <Lock
                    size={16}
                    className="shrink-0 text-[#9B8D7A]"
                    aria-hidden="true"
                  />
                </div>
              ),
            )}

            <div className="border-t border-[#D3AF85]/40 pt-5">
              <Link
                to="/"
                replace
                onClick={playButtonSound}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#B8750D] bg-linear-to-b from-[#FFF0A6] via-[#F4B315] to-[#E59312] px-4 py-3 text-sm font-bold text-[#1A141A] hover:brightness-105"
              >
                <LogIn size={18} aria-hidden="true" />
                Return to Login
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
