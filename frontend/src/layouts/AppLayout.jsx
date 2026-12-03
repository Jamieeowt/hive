import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import BuzzBotWidget from "../components/BuzzBotWidget";
import DevRoleSwitcher from "../components/DevRoleSwitcher";
import PageLoader from "../components/PageLoader";
import RouteErrorBoundary from "../components/RouteErrorBoundary";
import honeycombBg from "../assets/honeycomb-bg.jpg";

// The shared frame for every page after login (Seeker AND Keeper).
export default function AppLayout() {
  const location = useLocation();

  return (
    <div className="relative flex min-h-svh flex-col overflow-x-clip bg-[#FFF9E8] font-manrope text-[#1A141A]">
      {/* skip link for keyboard users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#FFFCF5] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#8E5915]"
      >
        Skip to main content
      </a>

      {/* honeycomb texture (same image as the login pages) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage: `url("${honeycombBg}")`,
          backgroundRepeat: "repeat-y",
          backgroundSize: "100% auto",
          backgroundPosition: "top center",
          opacity: 0.08,
        }}
      />

      <Navbar />

      <main
        id="main-content"
        className="relative z-10 mx-auto min-h-0 w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8"
      >
        {/* The Navbar stays visible while a page downloads or if it fails.
            key={pathname} clears an old error when you go to another page. */}
        <RouteErrorBoundary key={location.pathname}>
          <Suspense fallback={<PageLoader label="Loading page..." />}>
            <Outlet />
          </Suspense>
        </RouteErrorBoundary>
      </main>

      {/* BuzzBot chat widget: shown on every page after login */}
      <BuzzBotWidget />

      {/* TEMPORARY dev tool – delete this line when real login exists */}
      <DevRoleSwitcher />
    </div>
  );
}
