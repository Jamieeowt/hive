import { useState } from "react";
import { Link } from "react-router-dom";
import { Building2 } from "lucide-react";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import HiveButton from "../../components/HiveButton";
import MyListingCard from "../../components/MyListingCard";
import MyListingCardSkeleton from "../../components/MyListingCardSkeleton";
import { useSession } from "../../context/session";
import useAsyncData from "../../hooks/useAsyncData";
import { fetchMyListings, updateListingStatus } from "../../services/mockApi";
import { playButtonSound } from "../../utils/buttonSound";

export default function MyListings() {
  const { user } = useSession();

  // BACKEND PLACEHOLDER: fetchMyListings (services/mockApi.js) will become a
  // real request for the logged-in Keeper's listings.
  const {
    data: myListings,
    error,
    isLoading,
    retry,
  } = useAsyncData(fetchMyListings, user.id);

  // Status changes made on this screen. Only lives until the page reloads,
  // because nothing is saved (see services/mockApi.js).
  const [statusById, setStatusById] = useState({});

  async function handleUpdateStatus(listingId, status) {
    await updateListingStatus({ listingId, status });
    setStatusById((previous) => ({ ...previous, [listingId]: status }));
  }

  return (
    <div className="flex flex-col lg:h-full lg:min-h-0 lg:flex-1 lg:flex-row lg:overflow-hidden">
      <div className="flex min-w-0 flex-1 flex-col lg:h-full lg:min-h-0 lg:overflow-hidden">
        {/* Full-width white hexagonal header band */}
        <header className="hive-hex-header-band w-full shrink-0 border-b border-[#3A2510]/12 px-4 py-4 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h1 className="font-barlow text-2xl font-extrabold text-[#1A141A] sm:text-3xl">
                {myListings
                  ? `My Property Listings (${myListings.length})`
                  : "My Property Listings"}
              </h1>
              <p className="mt-0.5 font-manrope text-sm text-[#5A5248]">
                Review and manage the rooms you posted.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              <HiveButton
                as={Link}
                to="/post-room"
                onClick={playButtonSound}
                fullWidth={false}
                marginTop={false}
                className="rounded-full! px-6 shadow-[0_2px_10px_rgba(229,147,18,0.28)]"
              >
                + Post a New Room
              </HiveButton>
            </div>
          </div>
        </header>

        {/* Scrollable listings body */}
        <div className="min-h-0 flex-1 px-4 py-5 pb-24 sm:px-6 lg:overflow-y-auto lg:overscroll-contain lg:px-6 lg:py-6 lg:pb-24 [scrollbar-gutter:stable]">
          {isLoading ? (
            <div role="status" aria-busy="true">
              <span className="sr-only">Loading your listings...</span>
              <ul aria-hidden="true" className="flex flex-col gap-4">
                {[1, 2, 3].map((item) => (
                  <li key={item}>
                    <MyListingCardSkeleton />
                  </li>
                ))}
              </ul>
            </div>
          ) : error ? (
            <ErrorState
              title="We couldn't load your listings"
              message="Please check your internet connection and try again."
              onRetry={retry}
            />
          ) : myListings.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No listings yet"
              action={
                <HiveButton
                  as={Link}
                  to="/post-room"
                  onClick={playButtonSound}
                  fullWidth={false}
                  marginTop={false}
                  className="rounded-full! px-6"
                >
                  Create Your First Listing
                </HiveButton>
              }
            >
              You haven&apos;t posted any rooms or bedspaces yet.
            </EmptyState>
          ) : (
            <section aria-label="Your listings">
              <ul className="flex flex-col gap-4">
                {myListings.map((listing) => (
                  <li key={listing.id}>
                    <MyListingCard
                      listing={listing}
                      status={statusById[listing.id] ?? listing.status}
                      onUpdateStatus={handleUpdateStatus}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
