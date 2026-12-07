
import { lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import NotFound from "./pages/NotFound";
import BeeCursor from "./components/BeeCursor";
import AppLayout from "./layouts/AppLayout";
import RoleRoute from "./components/RoleRoute";
import { useSession } from "./context/session";

// Lazy-loaded pages
const HivesHub = lazy(() => import("./pages/app/HivesHub"));
const RoomDetails = lazy(() => import("./pages/app/RoomDetails"));
const FindABeestie = lazy(() => import("./pages/app/FindABeestie"));
const PostRoom = lazy(() => import("./pages/app/PostRoom"));
const MyListings = lazy(() => import("./pages/app/MyListings"));
const EditListing = lazy(() => import("./pages/app/EditListing"));
const Messages = lazy(() => import("./pages/app/Messages"));
const Settings = lazy(() => import("./pages/app/Settings"));
const GuestRestricted = lazy(() => import("./pages/app/GuestRestricted"));
const GuestSettings = lazy(() => import("./pages/app/GuestSettings"));
const AdminDashboard = lazy(() => import("./pages/app/AdminDashboard"));

// Restrict Admin Dashboard to administrators.
function AdminRoute({ children }) {
  const { user } = useSession();

  if (!user || user.role === "guest") {
    return <Navigate to="/" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/hives" replace />;
  }

  return children;
}

// Display restricted pages for guests while preserving
// the original pages for registered users.
function GuestAwareRoute({ children, guestFallback }) {
  const { user } = useSession();

  if (!user || user.role === "guest") {
    return guestFallback;
  }

  return children;
}

function App() {
  return (
    <>
      <BeeCursor />

      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Shared application layout */}
        <Route element={<AppLayout />}>

          {/* Hives Hub */}
          <Route path="hives" element={<HivesHub />} />

          {/* Guest-restricted Room Details */}
          <Route
            path="hives/:listingId"
            element={
              <GuestAwareRoute guestFallback={<GuestRestricted />}>
                <RoomDetails />
              </GuestAwareRoute>
            }
          />

          {/* Guest and registered user Settings */}
          <Route
            path="settings"
            element={
              <GuestAwareRoute guestFallback={<GuestSettings />}>
                <Settings />
              </GuestAwareRoute>
            }
          />

          {/* Admin-only dashboard */}
          <Route
            path="admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />

          {/* Messages */}
          <Route element={<RoleRoute itemKey="messages" />}>
            <Route path="messages" element={<Messages />} />
          </Route>

          {/* Seekers and eligible Keeper Sharers */}
          <Route element={<RoleRoute itemKey="beesties" />}>
            <Route path="beesties" element={<FindABeestie />} />
          </Route>

          {/* Keepers only */}
          <Route element={<RoleRoute itemKey="post-room" />}>
            <Route path="post-room" element={<PostRoom />} />
          </Route>

          {/* Keeper listing management */}
          <Route element={<RoleRoute itemKey="my-listings" />}>
            <Route path="my-listings" element={<MyListings />} />
            <Route
              path="my-listings/:listingId/edit"
              element={<EditListing />}
            />
          </Route>

        </Route>

        {/* Page not found */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;
