import { Navigate, Outlet } from "react-router-dom";
import { useSession } from "../context/session";
import { canUserAccess, findNavItem } from "../config/navItems";

export default function RoleRoute({ itemKey }) {
  const { user } = useSession();

  if (!user) return <Navigate to="/" replace />;

  if (!canUserAccess(user, findNavItem(itemKey))) {
    return <Navigate to="/hives" replace />;
  }

  return <Outlet />;
}
