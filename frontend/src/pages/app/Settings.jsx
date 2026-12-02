import PageHeader from "../../components/PageHeader";
import PhasePlaceholder from "../../components/PhasePlaceholder";

export default function Settings() {
  return (
    <>
      <PageHeader
        title="Account Settings"
        subtitle="Manage your personal information."
      />
      <PhasePlaceholder phase="Phase 6">
        Your profile details and account settings will appear here.
      </PhasePlaceholder>
    </>
  );
}
