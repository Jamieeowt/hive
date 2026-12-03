import { Link, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, Search, TriangleAlert } from "lucide-react";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import HiveButton from "../../components/HiveButton";
import KeeperActionCard from "../../components/KeeperActionCard";
import ListingDetailsCard from "../../components/ListingDetailsCard";
import ListingGallery from "../../components/ListingGallery";
import ReportListingForm from "../../components/ReportListingForm";
import ReviewsSection from "../../components/ReviewsSection";
import RoomDetailsSkeleton from "../../components/RoomDetailsSkeleton";
import Tag from "../../components/Tag";
import useAsyncData from "../../hooks/useAsyncData";
import { fetchListingById } from "../../services/mockApi";
import { playButtonSound } from "../../utils/buttonSound";

// Color of the status tag (Available / Occupied / Removed / Taken Down).
const STATUS_TONES = {
  Available: "green",
  Occupied: "gray",
  Removed: "red",
  "Taken Down": "red",
};

const backLinkClass =
  "inline-flex items-center gap-1.5 font-manrope text-sm font-bold text-[#8E5915] hover:text-[#E59312] hover:underline";

export default function RoomDetails() {
  // "listingId" comes from the route path "hives/:listingId" in App.jsx.
  const { listingId } = useParams();

  // BACKEND PLACEHOLDER: fetchListingById (services/mockApi.js) will become a
  // real request. It returns null when the listing does not exist.
  const {
    data: listing,
    error,
    isLoading,
    retry,
  } = useAsyncData(fetchListingById, listingId);

  // 1. Waiting for the data
  if (isLoading) return <RoomDetailsSkeleton />;

  // 2. The request failed (slow or no internet, server error)
  if (error) {
    return (
      <ErrorState
        title="We couldn't load this hive"
        message="Please check your internet connection and try again."
        onRetry={retry}
        extra={
          <HiveButton
            as={Link}
            to="/hives"
            onClick={playButtonSound}
            fullWidth={false}
            marginTop={false}
          >
            Back to Hives Hub
          </HiveButton>
        }
      />
    );
  }

  // 3. Wrong or old address, e.g. /hives/9999
  if (!listing) {
    return (
      <EmptyState
        icon={Search}
        title="We couldn't find that hive"
        action={
          <HiveButton
            as={Link}
            to="/hives"
            onClick={playButtonSound}
            fullWidth={false}
            marginTop={false}
          >
            Back to Hives Hub
          </HiveButton>
        }
      >
        This listing may have been removed or the link may be incorrect.
      </EmptyState>
    );
  }

  const { property, keeper } = listing;

  return (
    <>
      <div className="mb-4">
        <Link to="/hives" className={backLinkClass}>
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Hives Hub
        </Link>
      </div>

      {/* Top card: photo, tags, title, location */}
      <section
        aria-labelledby="listing-title"
        className="mb-6 rounded-2xl border border-[#D3AF85]/40 bg-[#FFFCF5] p-3 shadow-[0_8px_24px_rgba(66,55,56,0.08)] sm:p-4"
      >
        <ListingGallery photos={listing.photos} title={listing.title} />

        <div className="mt-4 flex flex-col gap-2 px-1 pb-1">
          <div className="flex flex-wrap gap-1.5">
            <Tag tone={listing.purpose === "Sharer" ? "honey" : "brown"}>
              {listing.purpose}
            </Tag>
            <Tag tone="beige">{property.housingType}</Tag>
            <Tag tone={STATUS_TONES[listing.status] ?? "gray"}>
              {listing.status}
            </Tag>
            {keeper.isVerified ? (
              <Tag tone="green">Verified Keeper</Tag>
            ) : (
              <Tag tone="red">
                <TriangleAlert size={12} aria-hidden="true" className="mr-1" />
                Unverified Keeper
              </Tag>
            )}
          </div>

          <h1
            id="listing-title"
            className="font-barlow text-2xl font-extrabold leading-snug text-[#1A141A] sm:text-3xl"
          >
            {listing.title}
          </h1>

          <p className="flex items-start gap-1.5 font-manrope text-sm leading-6 text-[#5A5248]">
            <MapPin size={16} className="mt-1 shrink-0" aria-hidden="true" />
            <span>
              <span className="font-bold text-[#423738]">{property.name}</span>{" "}
              — {property.address}
            </span>
          </p>
        </div>
      </section>

      {/* Two columns on laptops (details + reviews left, price/Keeper +
          report right). One column on phones and tablets. */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="flex min-w-0 flex-col gap-6">
          <ListingDetailsCard listing={listing} />
          <ReviewsSection key={listing.id} listing={listing} />
        </div>

        <aside className="flex min-w-0 flex-col gap-6">
          <KeeperActionCard listing={listing} />
          <ReportListingForm key={listing.id} listing={listing} />
        </aside>
      </div>
    </>
  );
}
