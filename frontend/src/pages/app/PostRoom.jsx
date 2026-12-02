import PageHeader from "../../components/PageHeader";
import PhasePlaceholder from "../../components/PhasePlaceholder";

export default function PostRoom() {
  return (
    <>
      <PageHeader
        title="Post a Room"
        subtitle="Publish a room or bedspace listing."
      />
      <PhasePlaceholder phase="Phase 4">
        The listing form (location, pricing, inclusions, and photos) will appear
        here.
      </PhasePlaceholder>
    </>
  );
}
