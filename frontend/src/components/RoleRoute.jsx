
import { Navigate, Outlet } from "react-router-dom";
import { useSession } from "../context/session";
import { canUserAccess, findNavItem, isItemLocked } from "../config/navItems";
import PageHeader from "./PageHeader";
import VerificationLock from "./VerificationLock";

const PAGE_SUBTITLES = {
  messages: "View and manage your conversations.",
  beesties: "Find your ideal roommate near PUP Main.",
  "post-room": "Create and publish your property listing.",
  "my-listings": "Review and manage the rooms you posted.",
};

export default function RoleRoute({ itemKey }) {
  const { user } = useSession();

  if (!user) return <Navigate to="/" replace />;

  const item = findNavItem(itemKey);

  // Wrong kind of account: send them back to the Hives Hub.
  if (!canUserAccess(user, item)) {
    return <Navigate to="/hives" replace />;
  }

  // Right kind of account, but not verified yet: show the lock panel.
  if (isItemLocked(user, item)) {
    return (
      <div className="flex w-full min-w-0 flex-1 flex-col">

        <PageHeader
          variant="band"
          title={item.label}
          subtitle={
            PAGE_SUBTITLES[itemKey] ||
            "Verify your account to access this feature."
          }
        />

        <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          <VerificationLock feature={item.label} />
        </div>

      </div>
    );
  }

  return <Outlet />;
}
