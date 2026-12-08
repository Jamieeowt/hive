import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Lock, Search } from "lucide-react";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import HiveButton from "../../components/HiveButton";
import ListingForm from "../../components/ListingForm";
import PageHeader from "../../components/PageHeader";
import PageLoader from "../../components/PageLoader";
import { useSession } from "../../context/session";
import useAsyncData from "../../hooks/useAsyncData";
import { fetchListingById, updateListing } from "../../services/api";
import { listingToFormValues } from "../../utils/listingFormValues";
import { playButtonSound } from "../../utils/buttonSound";

const backLinkClass =
  "inline-flex items-center gap-1.5 font-manrope text-sm font-bold text-[#8E5915] hover:text-[#E59312] hover:underline";

export default function EditListing() {
  const { listingId } = useParams();
  const { user } = useSession();
  const [saved, setSaved] = useState(null);
  const successRef = useRef(null);

  const {
    data: listing,
    error,
    isLoading,
    retry,
  } = useAsyncData(fetchListingById, listingId);

  useEffect(() => {
    if (saved) {
      window.scrollTo({ top: 0 });
      successRef.current?.focus();
    }
  }, [saved]);

  if (isLoading) {
    return <PageLoader label="Loading listing..." />;
  }

  if (error) {
    return (
      <ErrorState
        title="We couldn't load this listing"
        message="Please check your internet connection and try again."
        onRetry={retry}
      />
    );
  }

  const isOwner = Boolean(listing) && listing.keeper.id === user?.id;

  if (!isOwner) {
    return (
      <EmptyState
        icon={Search}
        title="We couldn't find that listing"
        action={
          <HiveButton
            as={Link}
            to="/my-listings"
            onClick={playButtonSound}
            fullWidth={false}
            marginTop={false}
          >
            Back to My Listings
          </HiveButton>
        }
      >
        It may have been removed, or it isn&apos;t one of your listings.
      </EmptyState>
    );
  }

  if (listing.status === "Taken Down") {
    return (
      <EmptyState
        icon={Lock}
        title="This listing is locked"
        action={
          <HiveButton
            as={Link}
            to="/my-listings"
            onClick={playButtonSound}
            fullWidth={false}
            marginTop={false}
          >
            Back to My Listings
          </HiveButton>
        }
      >
        It was taken down by an Admin and cannot be modified.
      </EmptyState>
    );
  }

  async function handleSubmit(updated) {
    await updateListing({ listingId: listing.id, listing: updated });
    setSaved(updated);
  }

  return (
    <>
      <div className="mb-4">
        <Link to="/my-listings" className={backLinkClass}>
          <ArrowLeft size={16} aria-hidden="true" />
          Back to My Listings
        </Link>
      </div>

      <PageHeader
        title="Edit Listing"
        subtitle={listing.title}
        className="hive-hex-header-band rounded-2xl border border-[#3A2510]/12 px-5 py-4"
      />

      {saved ? (
        <section
          aria-labelledby="saved-title"
          className="mx-auto w-full max-w-3xl rounded-2xl border border-[#D3AF85]/40 bg-[#FFFCF5] p-6 text-center shadow-[0_8px_24px_rgba(66,55,56,0.08)] sm:p-10"
        >
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#4BB543]/20 text-[#1F6B1A]">
            <CheckCircle2 size={30} aria-hidden="true" />
          </span>

          <h2
            id="saved-title"
            ref={successRef}
            tabIndex={-1}
            className="mt-3 font-barlow text-xl font-bold text-[#1A141A] outline-none sm:text-2xl"
          >
            Your changes were saved
          </h2>

          <p className="mt-2 wrap-break-word font-manrope text-sm font-bold text-[#423738]">
            {saved.title}
          </p>

          <p
            role="status"
            className="mx-auto mt-4 max-w-md rounded-xl border border-[#D3AF85]/50 bg-[#FFF9E8] p-3 font-manrope text-xs leading-5 text-[#8E5915]"
          >
            Your updated listing details and photos are now live in My Listings
            and the Hives Hub.
          </p>

          <div className="mt-5 flex justify-center">
            <HiveButton
              as={Link}
              to="/my-listings"
              onClick={playButtonSound}
              fullWidth={false}
              marginTop={false}
            >
              Back to My Listings
              <span className="text-xl">→</span>
            </HiveButton>
          </div>
        </section>
      ) : (
        <ListingForm
          key={listing.id}
          heading="Edit Details & Photos"
          submitLabel="Save Changes"
          submittingLabel="Saving..."
          submitErrorMessage="We could not save your changes. Please try again."
          initialValues={listingToFormValues(listing)}
          requirePhotos={false}
          photoNote={`Photos are optional when editing. This listing has ${listing.photos.length} saved ${
            listing.photos.length === 1 ? "photo" : "photos"
          }; any new photos you upload here will be added to the gallery.`}
          onSubmit={handleSubmit}
        />
      )}
    </>
  );
}