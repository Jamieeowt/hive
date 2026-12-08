import { Navigate, Outlet } from "react-router-dom";
import { useSession } from "../context/session";
import { canUserAccess, findNavItem, isItemLocked } from "../config/navItems";
import PageHeader from "./PageHeader";
import VerificationLock from "./VerificationLock";

export default function RoleRoute({ itemKey }) {
  const { user, isLoadingSession } = useSession();

  if (isLoadingSession) return null;
  if (!user) return <Navigate to="/" replace />;

  const item = findNavItem(itemKey);

  if (!canUserAccess(user, item)) {
    return <Navigate to="/hives" replace />;
  }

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