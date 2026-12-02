import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, TriangleAlert } from "lucide-react";
import HiveButton from "../../components/HiveButton";
import ListingForm from "../../components/ListingForm";
import PageHeader from "../../components/PageHeader";
import { useSession } from "../../context/session";
import { submitListing } from "../../services/mockApi";
import { formatPesoWhole } from "../../utils/formatters";
import { playButtonSound } from "../../utils/buttonSound";

export default function PostRoom() {
  const { user } = useSession();
  const [posted, setPosted] = useState(null);
  // Changing this key gives "Post Another Room" a fresh, empty form.
  const [formKey, setFormKey] = useState(0);
  const successRef = useRef(null);

  // After a successful post, scroll up and move focus to the success title.
  useEffect(() => {
    if (posted) {
      window.scrollTo({ top: 0 });
      successRef.current?.focus();
    }
  }, [posted]);

  async function handleSubmit(listing) {
    // BACKEND PLACEHOLDER: nothing is saved yet (see services/mockApi.js).
    await submitListing(listing);
    setPosted(listing);
  }

  function handlePostAnother() {
    playButtonSound();
    setPosted(null);
    setFormKey((key) => key + 1);
  }

  return (
    <>
      <PageHeader
        title="Post a Room"
        subtitle="Publish a room or bedspace listing."
      />

      {!user.isVerified && (
        <div className="mx-auto mb-4 flex max-w-3xl items-start gap-2 rounded-xl border border-[#F4B315]/60 bg-[#FFF3D0] p-3 font-manrope text-xs leading-5 text-[#70420F]">
          <TriangleAlert
            size={16}
            aria-hidden="true"
            className="mt-0.5 shrink-0"
          />
          <p>
            <span className="font-bold">Your account is not verified yet.</span>{" "}
            You can post rooms, but your listings will show an{" "}
            <span className="font-bold">Unverified Keeper</span> tag until your
            valid ID is approved.{" "}
            <Link
              to="/settings"
              className="font-bold underline hover:text-[#8E5915]"
            >
              Check your verification status
            </Link>
          </p>
        </div>
      )}

      {posted ? (
        <section
          aria-labelledby="posted-title"
          className="mx-auto w-full max-w-3xl rounded-2xl border border-[#D3AF85]/40 bg-[#FFFCF5] p-6 text-center shadow-[0_8px_24px_rgba(66,55,56,0.08)] sm:p-10"
        >
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#4BB543]/20 text-[#1F6B1A]">
            <CheckCircle2 size={30} aria-hidden="true" />
          </span>

          <h2
            id="posted-title"
            ref={successRef}
            tabIndex={-1}
            className="mt-3 font-barlow text-xl font-bold text-[#1A141A] outline-none sm:text-2xl"
          >
            Your listing was submitted
          </h2>

          <p className="mt-2 wrap-break-word font-manrope text-sm font-bold text-[#423738]">
            {posted.title}
          </p>
          <p className="font-manrope text-sm text-[#5A5248]">
            {posted.propertyName} · {formatPesoWhole(posted.monthlyRent)} / mo ·{" "}
            {posted.photos.length}{" "}
            {posted.photos.length === 1 ? "photo" : "photos"}
          </p>

          <p
            role="status"
            className="mx-auto mt-4 max-w-md rounded-xl border border-[#D3AF85]/50 bg-[#FFF9E8] p-3 font-manrope text-xs leading-5 text-[#8E5915]"
          >
            <span className="font-bold">Placeholder:</span> Nothing was saved or
            uploaded. Once the backend is connected, this listing will appear in
            My Listings and the Hives Hub.
          </p>

          <div className="mt-5 flex flex-col items-center justify-center gap-2 sm:flex-row">
            <HiveButton
              as={Link}
              to="/my-listings"
              onClick={playButtonSound}
              fullWidth={false}
              marginTop={false}
            >
              Go to My Listings
              <span className="text-xl">→</span>
            </HiveButton>

            <button
              type="button"
              onClick={handlePostAnother}
              className="h-12 rounded-xl border border-[#D3AF85] px-5 font-manrope font-bold text-[#423738] transition-colors hover:bg-[#FFF3D0] hover:text-[#8E5915]"
            >
              Post Another Room
            </button>
          </div>
        </section>
      ) : (
        <ListingForm key={formKey} onSubmit={handleSubmit} />
      )}
    </>
  );
}
