import { Link, useParams } from "react-router-dom";
import PageHeader from "../../components/PageHeader";
import PhasePlaceholder from "../../components/PhasePlaceholder";

export default function RoomDetails() {
  const { listingId } = useParams();

  return (
    <>
      <PageHeader
        title="Room Details"
        subtitle={`Listing reference: ${listingId}`}
        actions={
          <Link
            to="/hives"
            className="font-manrope text-sm font-bold text-[#8E5915] underline hover:text-[#E59312]"
          >
            Back to Hives Hub
          </Link>
        }
      />
      <PhasePlaceholder phase="Phase 2">
        Photos, pricing details, inclusions, reviews, and the report form will
        appear here.
      </PhasePlaceholder>
    </>
  );
}
