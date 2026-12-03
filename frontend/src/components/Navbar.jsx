import { useState, useEffect } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { LogOut, Menu, X, Lock, TriangleAlert, BadgeCheck } from "lucide-react";
import hiveLogo from "../assets/hive-logo.PNG";
import { useSession } from "../context/session";
import { getNavItemsForUser, isItemLocked } from "../config/navItems";
import { getUnverifiedLabel } from "../utils/permissions";
import { playButtonSound } from "../utils/buttonSound";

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
  const { user, logout } = useSession();
  const navigate = useNavigate();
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

  function handleLogout() {
    playButtonSound();
    setMenuOpen(false);
    logout();
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#D3AF85]/50 bg-[#FFFCF5]/95 shadow-[0_2px_12px_rgba(66,55,56,0.08)] backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          to="/hives"
          aria-label="HIVE – go to Hives Hub"
          className="flex shrink-0 items-center gap-2 rounded-lg"
        >
          <img
            src={hiveLogo}
            alt=""
            aria-hidden="true"
            className="h-11 w-11 object-contain sm:h-11 sm:w-11 lg:h-12 lg:w-12 xl:h-13 xl:w-13"
          />
          <span className="font-cinzel text-2xl font-bold tracking-wide text-[#8E5915]">
            HIVE
          </span>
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

        {/* Desktop user area */}
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <div className="flex items-center gap-2">
            <span className="hidden font-manrope text-sm font-semibold text-[#423738] xl:inline">
              {user.username}
            </span>
            <RoleBadge user={user} />
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-1.5 rounded-full border border-[#D3AF85] px-3 py-2 font-manrope text-sm font-semibold text-[#423738] transition-colors hover:bg-[#FFF3D0] hover:text-[#8E5915]"
          >
            <LogOut size={16} aria-hidden="true" />
            Log Out
          </button>
        </div>

        {/* Mobile menu button */}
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

          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#D3AF85] px-4 py-3 font-manrope text-sm font-semibold text-[#423738] transition-colors hover:bg-[#FFF3D0] hover:text-[#8E5915]"
          >
            <LogOut size={16} aria-hidden="true" />
            Log Out
          </button>
        </div>
      )}
    </header>
  );
}
