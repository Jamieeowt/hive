import { Navigate, Outlet } from "react-router-dom";
import { useSession } from "../context/session";
import { canUserAccess, findNavItem, isItemLocked } from "../config/navItems";
import PageHeader from "./PageHeader";
import VerificationLock from "./VerificationLock";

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
      <>
        <PageHeader title={item.label} />
        <VerificationLock feature={item.label} />
      </>
    );
  }

  return <Outlet />;
}
