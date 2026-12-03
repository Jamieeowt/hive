import buildings from "../assets/buildings.svg";
export default function ListingImage({ src, alt = "", className = "" }) {
  if (src) {
    return (
      <img src={src} alt={alt} className={`w-full object-cover ${className}`} />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`flex w-full items-end justify-center bg-[#FFF3D0] ${className}`}
    >
      <img
        src={buildings}
        alt=""
        className="h-3/5 w-3/5 object-contain object-bottom opacity-40"
      />
    </div>
  );
}
