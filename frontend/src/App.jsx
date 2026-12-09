import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import NotFound from "./pages/NotFound";
import BeeCursor from "./components/BeeCursor";
import AppLayout from "./layouts/AppLayout";
import RoleRoute from "./components/RoleRoute";
import { useSession } from "./context/session";

const HivesHub = lazy(() => import("./pages/app/HivesHub"));
const RoomDetails = lazy(() => import("./pages/app/RoomDetails"));
const FindABeestie = lazy(() => import("./pages/app/FindABeestie"));
const PostRoom = lazy(() => import("./pages/app/PostRoom"));
const MyListings = lazy(() => import("./pages/app/MyListings"));
const EditListing = lazy(() => import("./pages/app/EditListing"));
const Messages = lazy(() => import("./pages/app/Messages"));
const Settings = lazy(() => import("./pages/app/Settings"));
const AdminDashboard = lazy(() => import("./pages/app/AdminDashboard"));
const HivesMap = lazy(() => import("./pages/app/HivesMap"));

function AdminRoute({ children }) {
  const { user, loading } = useSession();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFF9E8] text-sm font-semibold text-[#8E5915]">
        Loading Admin Dashboard...
      </div>
    );
  }

  if (!user || user.role === "guest") {
    return <Navigate to="/" replace />;
  }

  const isAdmin =
    String(user.role || "").toLowerCase() === "admin" ||
    Number(user.userCode ?? user.user_code) === 3;

  if (!isAdmin) {
    return <Navigate to="/hives" replace />;
  }

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FFF9E8] text-sm font-semibold text-[#8E5915]">
          Loading Admin Dashboard...
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

function App() {
  return (
    <>
      <BeeCursor />

      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Admin Dashboard */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

        {/* Pages after login: shared layout for Seekers and Keepers */}
        <Route element={<AppLayout />}>
          <Route path="map" element={<HivesMap />} />

          <Route path="hives" element={<HivesHub />} />
          <Route path="hives/:listingId" element={<RoomDetails />} />
          <Route path="settings" element={<Settings />} />

          <Route element={<RoleRoute itemKey="messages" />}>
            <Route path="messages" element={<Messages />} />
          </Route>

          <Route element={<RoleRoute itemKey="beesties" />}>
            <Route path="beesties" element={<FindABeestie />} />
          </Route>

          <Route element={<RoleRoute itemKey="post-room" />}>
            <Route path="post-room" element={<PostRoom />} />
          </Route>

          <Route element={<RoleRoute itemKey="my-listings" />}>
            <Route path="my-listings" element={<MyListings />} />
            <Route path="my-listings/:listingId/edit" element={<EditListing />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;