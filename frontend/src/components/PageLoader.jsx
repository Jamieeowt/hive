import mascotLoading from "../assets/mascot-loading.gif";

// full-area loader shown while a page loads
export default function PageLoader({ label = "Loading page..." }) {
  return (
    <div
      role="status"
      className="flex min-h-[50svh] flex-col items-center justify-center gap-1 text-center"
    >
      <div
        aria-hidden="true"
        className="h-15 w-40 overflow-hidden sm:h-20 sm:w-44"
      >
        <img src={mascotLoading} alt="" className="block w-full" />
      </div>

      <p className="font-manrope text-sm font-semibold text-[#423738]">
        {label}
      </p>
    </div>
  );
}
