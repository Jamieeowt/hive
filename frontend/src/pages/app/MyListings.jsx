import PageHeader from "../../components/PageHeader";
import PhasePlaceholder from "../../components/PhasePlaceholder";

export default function MyListings() {
  return (
    <>
      <PageHeader
        title="My Listings"
        subtitle="Review and manage the rooms you posted."
      />
      <PhasePlaceholder phase="Phase 4">
        Your listings, their status, and the edit controls will appear here.
      </PhasePlaceholder>
    </>
  );
}
