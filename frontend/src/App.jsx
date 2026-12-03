import { lazy } from "react";
import { Routes, Route } from "react-router-dom";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import NotFound from "./pages/NotFound";
import BeeCursor from "./components/BeeCursor";
import AppLayout from "./layouts/AppLayout";
import RoleRoute from "./components/RoleRoute";

// These pages loads only when they are opened. While they load,
// AppLayout shows a loader or an error screen if the load fails.
const HivesHub = lazy(() => import("./pages/app/HivesHub"));
const RoomDetails = lazy(() => import("./pages/app/RoomDetails"));
const FindABeestie = lazy(() => import("./pages/app/FindABeestie"));
const PostRoom = lazy(() => import("./pages/app/PostRoom"));
const MyListings = lazy(() => import("./pages/app/MyListings"));
const EditListing = lazy(() => import("./pages/app/EditListing"));
const Messages = lazy(() => import("./pages/app/Messages"));
const Settings = lazy(() => import("./pages/app/Settings"));

function App() {
  return (
    <>
      <BeeCursor />

      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Pages after login: shared layout for Seekers and Keepers */}
        <Route element={<AppLayout />}>
          {/* Always open (even when the account is not verified yet) */}
          <Route path="hives" element={<HivesHub />} />
          <Route path="hives/:listingId" element={<RoomDetails />} />
          <Route path="settings" element={<Settings />} />

          {/* Locked until the account is verified */}
          <Route element={<RoleRoute itemKey="messages" />}>
            <Route path="messages" element={<Messages />} />
          </Route>

          {/* Seekers and Keeper Sharers only (also locked until verified) */}
          <Route element={<RoleRoute itemKey="beesties" />}>
            <Route path="beesties" element={<FindABeestie />} />
          </Route>

          {/* Keepers only (open even when unverified) */}
          <Route element={<RoleRoute itemKey="post-room" />}>
            <Route path="post-room" element={<PostRoom />} />
          </Route>
          <Route element={<RoleRoute itemKey="my-listings" />}>
            <Route path="my-listings" element={<MyListings />} />
            <Route
              path="my-listings/:listingId/edit"
              element={<EditListing />}
            />
          </Route>
        </Route>

        {/* Any other address, like /randomaddress */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;
