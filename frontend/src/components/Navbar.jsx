import { useState, useEffect } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { LogOut, Menu, X } from "lucide-react";
import bee from "../assets/bee.svg";
import { useSession } from "../context/session";
import { getNavItemsForUser } from "../config/navItems";
import { playButtonSound } from "../utils/buttonSound";

const desktopLinkClass = ({ isActive }) =>
  `rounded-full px-3 py-2 font-manrope text-sm font-semibold transition-colors ${
    isActive
      ? "bg-[#F4B315]/25 text-[#8E5915]"
      : "text-[#423738] hover:bg-[#FFF3D0] hover:text-[#8E5915]"
  }`;

const mobileLinkClass = ({ isActive }) =>
  `block rounded-xl px-4 py-3 font-manrope text-sm font-semibold transition-colors ${
    isActive
      ? "bg-[#F4B315]/25 text-[#8E5915]"
      : "text-[#423738] hover:bg-[#FFF3D0] hover:text-[#8E5915]"
  }`;

export default function Navbar() {
  const { user, logout } = useSession();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const items = getNavItemsForUser(user);
  const roleLabel = user.role === "keeper" ? "Keeper" : "Seeker";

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
            src={bee}
            alt=""
            aria-hidden="true"
            className="h-8 w-8 object-contain"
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
          {items.map((item) => (
            <NavLink key={item.key} to={item.to} className={desktopLinkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop user area */}
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <div className="flex items-center gap-2">
            <span className="hidden font-manrope text-sm font-semibold text-[#423738] xl:inline">
              {user.username}
            </span>
            <span className="rounded-full bg-[#F4B315]/25 px-2.5 py-1 font-manrope text-xs font-bold text-[#8E5915]">
              {roleLabel}
            </span>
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
          <p className="mb-2 flex items-center gap-2 px-4 font-manrope text-sm text-[#423738]">
            <span className="font-semibold">{user.username}</span>
            <span className="rounded-full bg-[#F4B315]/25 px-2.5 py-1 text-xs font-bold text-[#8E5915]">
              {roleLabel}
            </span>
          </p>

          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {items.map((item) => (
              <NavLink
                key={item.key}
                to={item.to}
                className={mobileLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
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
