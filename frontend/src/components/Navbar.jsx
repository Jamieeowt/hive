import { useState, useEffect } from "react";
import { NavLink, Link } from "react-router-dom";
import {
  Menu,
  X,
  Lock,
  TriangleAlert,
  BadgeCheck,
  Settings as SettingsIcon,
} from "lucide-react";
import hiveLogoName from "../assets/hive-logo-name.png";
import { useSession } from "../context/session";
import { getNavItemsForUser, isItemLocked } from "../config/navItems";
import { getUnverifiedLabel } from "../utils/permissions";

const desktopLinkClass =
  (locked) =>
  ({ isActive }) =>
    `rounded-full px-3 py-2 font-manrope text-sm font-semibold transition-colors ${
      isActive
        ? "bg-[#F4B315]/25 text-[#8E5915]"
        : `${locked ? "text-[#5A5248]" : "text-[#423738]"} hover:bg-[#FFF3D0] hover:text-[#8E5915]`
    }`;

const mobileLinkClass =
  (locked) =>
  ({ isActive }) =>
    `block rounded-xl px-4 py-3 font-manrope text-sm font-semibold transition-colors ${
      isActive
        ? "bg-[#F4B315]/25 text-[#8E5915]"
        : `${locked ? "text-[#5A5248]" : "text-[#423738]"} hover:bg-[#FFF3D0] hover:text-[#8E5915]`
    }`;

// The round Settings (gear) button on the right side of the navbar.
const settingsLinkClass = ({ isActive }) =>
  `flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors ${
    isActive
      ? "border-[#E59312] bg-[#F4B315]/25 text-[#8E5915]"
      : "border-[#D3AF85] text-[#423738] hover:bg-[#FFF3D0] hover:text-[#8E5915]"
  }`;

// Menu text, plus a padlock when the item is locked.
function NavItemLabel({ item, locked }) {
  return (
    <>
      {item.label}
      {locked && (
        <>
          <Lock
            size={13}
            aria-hidden="true"
            className="ml-1.5 inline-block align-[-1px]"
          />
          <span className="sr-only">
            {" "}
            (locked until your account is verified)
          </span>
        </>
      )}
    </>
  );
}

// Green "Verified Keeper/Seeker" or a red warning badge when Unverified
function RoleBadge({ user }) {
  const unverifiedLabel = getUnverifiedLabel(user);

  if (unverifiedLabel) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 font-manrope text-xs font-bold text-red-800">
        <TriangleAlert size={12} aria-hidden="true" />
        {unverifiedLabel}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#4BB543]/15 px-2.5 py-1 font-manrope text-xs font-bold text-[#1F6B1A]">
      <BadgeCheck size={12} aria-hidden="true" />
      Verified {user.role === "keeper" ? "Keeper" : "Seeker"}
    </span>
  );
}

export default function Navbar() {
  const { user } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);

  const items = getNavItemsForUser(user);

  // Let the Escape key close the mobile menu.
  useEffect(() => {
    if (!menuOpen) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  // "sticky top-0 z-40" keeps the bar fixed at the top of the screen.
  // (It only works because AppLayout uses overflow-x-clip, not -hidden.)
  return (
    <header className="sticky top-0 z-40 border-b border-[#D3AF85]/50 bg-[#FFFCF5]/95 shadow-[0_2px_12px_rgba(66,55,56,0.08)] backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Logo (picture with the HIVE name) */}
        <Link
          to="/hives"
          aria-label="HIVE – go to Hives Hub"
          className="flex shrink-0 items-center rounded-lg"
        >
          <img
            src={hiveLogoName}
            alt=""
            aria-hidden="true"
            className="h-10 w-auto object-contain sm:h-11 lg:h-12"
          />
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {items.map((item) => {
            const locked = isItemLocked(user, item);
            return (
              <NavLink
                key={item.key}
                to={item.to}
                className={desktopLinkClass(locked)}
              >
                <NavItemLabel item={item} locked={locked} />
              </NavLink>
            );
          })}
        </nav>

        {/* Right side: user info (desktop), Settings icon, mobile menu button */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-2 lg:flex">
            <span className="hidden font-manrope text-sm font-semibold text-[#423738] xl:inline">
              {user.username}
            </span>
            <RoleBadge user={user} />
          </div>

          <NavLink
            to="/settings"
            aria-label="Settings"
            title="Settings"
            onClick={() => setMenuOpen(false)}
            className={settingsLinkClass}
          >
            <SettingsIcon size={20} aria-hidden="true" />
          </NavLink>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#423738] transition-colors hover:bg-[#FFF3D0] hover:text-[#8E5915] lg:hidden"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile / tablet menu */}
      {menuOpen && (
        <div
          id="mobile-menu"
          className="max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-[#D3AF85]/40 bg-[#FFFCF5] px-4 pb-4 pt-3 sm:px-6 lg:hidden"
        >
          <p className="mb-2 flex flex-wrap items-center gap-2 px-4 font-manrope text-sm text-[#423738]">
            <span className="font-semibold">{user.username}</span>
            <RoleBadge user={user} />
          </p>

          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {items.map((item) => {
              const locked = isItemLocked(user, item);
              return (
                <NavLink
                  key={item.key}
                  to={item.to}
                  className={mobileLinkClass(locked)}
                  onClick={() => setMenuOpen(false)}
                >
                  <NavItemLabel item={item} locked={locked} />
                </NavLink>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
