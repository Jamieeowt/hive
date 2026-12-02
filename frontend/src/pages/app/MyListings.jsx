import { useState } from "react";
import { Link } from "react-router-dom";
import { Building2 } from "lucide-react";
import EmptyState from "../../components/EmptyState";
import HiveButton from "../../components/HiveButton";
import MyListingCard from "../../components/MyListingCard";
import PageHeader from "../../components/PageHeader";
import { useSession } from "../../context/session";
import { MOCK_LISTINGS } from "../../data/mockListings";
import { updateListingStatus } from "../../services/mockApi";
import { playButtonSound } from "../../utils/buttonSound";

export default function MyListings() {
  const { user } = useSession();

  // Status changes made on this screen. Only lives until the page reloads,
  // because nothing is saved (see services/mockApi.js).
  const [statusById, setStatusById] = useState({});

  // BACKEND PLACEHOLDER: replace with the Keeper's real listings from the API.
  // For now: the mock listings posted by the logged-in (mock) Keeper.
  const myListings = MOCK_LISTINGS.filter(
    (listing) => listing.keeper.id === user.id,
  );

  async function handleUpdateStatus(listingId, status) {
    await updateListingStatus({ listingId, status });
    setStatusById((previous) => ({ ...previous, [listingId]: status }));
  }

  return (
    <>
      <PageHeader
        title={`My Property Listings (${myListings.length})`}
        subtitle="Review and manage the rooms you posted."
        actions={
          <HiveButton
            as={Link}
            to="/post-room"
            onClick={playButtonSound}
            fullWidth={false}
            marginTop={false}
          >
            + Post a New Room
          </HiveButton>
        }
      />

      {myListings.length === 0 ? (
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
    </>
  );
}
