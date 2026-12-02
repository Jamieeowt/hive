import { Routes, Route } from "react-router-dom";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import BeeCursor from "./components/BeeCursor";
import AppLayout from "./layouts/AppLayout";
import RoleRoute from "./components/RoleRoute";
import HivesHub from "./pages/app/HivesHub";
import RoomDetails from "./pages/app/RoomDetails";
import FindABeestie from "./pages/app/FindABeestie";
import PostRoom from "./pages/app/PostRoom";
import MyListings from "./pages/app/MyListings";
import EditListing from "./pages/app/EditListing";
import Messages from "./pages/app/Messages";
import Settings from "./pages/app/Settings";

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
      </Routes>
    </>
  );
}

export default App;
