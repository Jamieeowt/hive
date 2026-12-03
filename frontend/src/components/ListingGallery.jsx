import { useState } from "react";
import ListingImage from "./ListingImage";

// Big picture + small thumbnails for a listing.
//   photos - list of image URLs (cover photo first). Can be empty.
//   title  - the listing title, used for the picture descriptions.
export default function ListingGallery({ photos = [], title }) {
  const [activeIndex, setActiveIndex] = useState(0);

  const hasPhotos = photos.length > 0;
  const activePhoto = hasPhotos ? photos[activeIndex] : undefined;

  return (
    <div className="flex flex-col gap-2">
      <div className="overflow-hidden rounded-xl border border-[#D3AF85]/40">
        {/* To make the picture taller or shorter, change the aspect-[...] below. */}
        <ListingImage
          src={activePhoto}
          alt={`Photo ${activeIndex + 1} of ${title}`}
          className="aspect-16/10 sm:aspect-2/1"
        />
      </div>

      {photos.length > 1 && (
        <ul
          aria-label="Listing photos"
          className="flex gap-2 overflow-x-auto pb-1"
        >
          {photos.map((photo, index) => (
            <li key={photo} className="shrink-0">
              <button
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Show photo ${index + 1} of ${photos.length}`}
                aria-pressed={index === activeIndex}
                className={`block overflow-hidden rounded-lg border-2 transition-colors ${
                  index === activeIndex
                    ? "border-[#E59312]"
                    : "border-transparent hover:border-[#D3AF85]"
                }`}
              >
                <img
                  src={photo}
                  alt=""
                  className="h-16 w-24 object-cover sm:h-20 sm:w-28"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
