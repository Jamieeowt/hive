import { useState } from "react";
import { Users, ShieldCheck, Building2, Flag, Star, TriangleAlert } from "lucide-react";
import ConfirmDialog from "../../components/ConfirmDialog";
import { MOCK_USERS } from "../../data/mockUsers";
import { MOCK_LISTINGS } from "../../data/mockListings";
import { MOCK_REVIEWS } from "../../data/mockReviews";
import { playButtonSound } from "../../utils/buttonSound";

// FRONTEND PREVIEW ONLY. Replace these records and actions with authenticated
// admin API calls when available. Never mutate shared mock data.
const ACCOUNT_STATUSES = ["Active", "Suspended", "Banned"];

function initialData() {
  return {
    users: Object.values(MOCK_USERS)
      .filter((user) => ["seeker", "keeper"].includes(user.role))
      .map((user) => ({ ...user, accountStatus: user.accountStatus ?? "Active" })),
    listings: MOCK_LISTINGS.map((listing) => ({ ...listing })),
    reviews: MOCK_REVIEWS.map((review) => ({ ...review })),
    reports: [{
      id: 1,
      listingId: 1002,
      reporter: "test1",
      reason: "Sample report for fraud moderation testing only.",
      status: "Pending",
    }],
  };
}

const fullName = (user) => `${user.firstName} ${user.lastName}`.trim();
const roleName = (user) => user.role === "keeper" ? "Keeper" : "Seeker";
const cell = "px-4 py-3 align-top";

function Status({ value }) {
  const color = ["Active", "Verified", "Available", "Dismissed"].includes(value)
    ? "bg-green-100 text-green-800"
    : ["Banned", "Confirmed Fraud", "Taken Down"].includes(value)
      ? "bg-red-100 text-red-800"
      : "bg-amber-100 text-amber-900";
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${color}`}>{value}</span>;
}

function Action({ children, onClick, tone = "primary", disabled = false }) {
  const colors = {
    primary: "border-[#B8750D] bg-linear-to-b from-[#FFF0A6] via-[#F4B315] to-[#E59312] text-[#1A141A]",
    success: "border-green-200 bg-green-100 text-green-800 hover:bg-green-200",
    danger: "border-red-200 bg-red-100 text-red-800 hover:bg-red-200",
    neutral: "border-[#D3AF85] bg-[#FFFCF5] text-[#8E5915] hover:bg-[#FFF3D0]",
  };
  return (
    <button type="button" disabled={disabled} onClick={() => { playButtonSound(); onClick(); }}
      className={`min-h-10 rounded-lg border px-3 py-2 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E5915] disabled:cursor-not-allowed disabled:opacity-50 ${colors[tone]}`}>
      {children}
    </button>
  );
}

function Stat({ label, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-[#D3AF85]/40 bg-[#FFFCF5] p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-[#423738]">{label}</span>
        <span className="shrink-0 rounded-xl bg-[#F4B315]/15 p-3"><Icon size={22} className={color} aria-hidden="true" /></span>
      </div>
      <p className={`mt-3 font-barlow text-4xl font-extrabold ${color}`}>{value}</p>
    </div>
  );
}

function Section({ title, description, icon: Icon, headers, empty, emptyMessage, children }) {
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-[#D3AF85]/40 bg-[#FFFCF5] shadow-sm">
      <div className="flex items-start gap-3 border-b border-[#D3AF85]/40 p-4 sm:p-5">
        <span className="shrink-0 rounded-xl bg-[#F4B315]/15 p-3"><Icon size={22} className="text-[#8E5915]" aria-hidden="true" /></span>
        <div><h2 className="font-barlow text-xl font-bold">{title}</h2><p className="text-sm text-[#5A5248]">{description}</p></div>
      </div>
      {empty ? <p className="p-6 text-center text-sm text-[#5A5248]">{emptyMessage}</p> : (
        <>
        <div className="mx-4 my-4 rounded-lg border border-[#D3AF85]/40 bg-[#FFF6DE] px-3 py-3 lg:hidden">
          <p className="text-center text-xs font-medium leading-5 text-[#8E5915]">
             ← Swipe sideways to view more columns →
                  </p>
             </div>
          <div className="w-full overflow-x-auto focus-visible:outline-2 focus-visible:outline-[#8E5915]" tabIndex={0} role="region" aria-label={`${title} table`}>
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-[#FFF3D0] text-[#8E5915]"><tr>{headers.map((header) => <th key={header} scope="col" className="px-4 py-3 text-xs font-bold uppercase">{header}</th>)}</tr></thead>
              <tbody className="divide-y divide-[#D3AF85]/30 text-[#423738]">{children}</tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

function AccountControl({ user, onSave }) {
  const [status, setStatus] = useState(user.accountStatus);
  return (
    <div className="flex items-center gap-2">
      <select aria-label={`Account status for ${user.username}`} value={status} onChange={(event) => setStatus(event.target.value)} className="min-h-10 rounded-lg border border-[#D3AF85] bg-[#FFFCF5] px-2 text-sm">
        {ACCOUNT_STATUSES.map((option) => <option key={option}>{option}</option>)}
      </select>
      <Action disabled={status === user.accountStatus} onClick={() => onSave(status)}>Save</Action>
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(initialData);
  const [pending, setPending] = useState(null);
  const [message, setMessage] = useState("");
  const { users, listings, reviews, reports } = data;
  const pendingUsers = users.filter((user) => !user.isVerified && user.hasUploadedDocument);
  const pendingReviews = reviews.filter((review) => review.verificationStatus === "Pending");
  const listingById = (id) => listings.find((listing) => listing.id === id);

  // Store a pure state update until the administrator confirms the action.
  function ask(title, target, subtitle, label, update, notice, danger = false) {
    setPending({ title, target, subtitle, label, update, notice, danger });
  }

  function verify(user, approved) {
    ask(approved ? "Approve verification?" : "Reject verification?", fullName(user),
      approved ? "Simulate verifying the document and activating the account. No actual document is available."
        : user.role === "keeper" ? "The mock Keeper will be suspended and must resubmit an ID." : "The mock Seeker remains active but unverified and must resubmit a COR.",
      approved ? "Approve" : "Reject",
      (old) => ({ ...old, users: old.users.map((item) => item.id === user.id ? { ...item, isVerified: approved, hasUploadedDocument: approved, accountStatus: !approved && item.role === "keeper" ? "Suspended" : "Active" } : item) }),
      approved ? "Mock verification approved." : "Mock verification rejected.", !approved);
  }

  function moderateReview(review, value) {
    ask("Confirm review decision?", `Review #${review.id} — ${review.reviewerName}`,
      `Mark this sample review as ${value}. No actual tenancy proof is available.`, value === "Verified" ? "Accept" : "Mark Unverified",
      (old) => ({ ...old, reviews: old.reviews.map((item) => item.id === review.id ? { ...item, verificationStatus: value } : item) }),
      `Mock review marked as ${value}.`);
  }

  function resolveReport(report, value) {
    const listing = listingById(report.listingId);
    const fraud = value === "Confirmed Fraud";
    if (fraud && (!listing || !users.some((user) => user.id === listing.keeper.id))) return;
    ask(fraud ? "Confirm fraud?" : "Dismiss report?", listing?.title ?? `Report #${report.id}`,
      fraud ? "The sample listing will be taken down and its mock Keeper account banned." : "The report will be dismissed without changing the listing or Keeper account.",
      fraud ? "Confirm Fraud" : "Dismiss",
      (old) => ({ ...old,
        reports: old.reports.map((item) => item.id === report.id ? { ...item, status: value } : item),
        listings: fraud ? old.listings.map((item) => item.id === report.listingId ? { ...item, status: "Taken Down" } : item) : old.listings,
        users: fraud ? old.users.map((item) => item.id === listing.keeper.id ? { ...item, accountStatus: "Banned" } : item) : old.users,
      }), fraud ? "Mock fraud confirmed. Listing taken down and Keeper banned." : "Mock report dismissed.", fraud);
  }

  function changeAccount(user, status) {
    ask("Update account status?", fullName(user), `Change this mock account to ${status}.`, "Save Changes",
      (old) => ({ ...old, users: old.users.map((item) => item.id === user.id ? { ...item, accountStatus: status } : item) }),
      `Mock account status updated to ${status}.`, status !== "Active");
  }

  function confirm() {
    if (!pending) return;
    playButtonSound();
    setData(pending.update);
    setMessage(pending.notice);
    setPending(null);
  }

  return (
    <div className="w-full min-w-0 bg-[#FFF9E8] font-manrope text-[#1A141A]">
      <header className="border-b border-[#D3AF85]/40 bg-[#FFFCF5] px-5 py-5 sm:px-8">
        <h1 className="font-barlow text-3xl font-extrabold">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-[#5A5248]">Manage users, account verifications, reviews, and listing reports.</p>
      </header>
      <div className="mx-auto max-w-7xl min-w-0 space-y-5 p-4 sm:p-6 lg:p-8">
        <div className="flex items-start gap-2 rounded-xl border border-[#D3AF85] bg-[#FFF3D0] p-3 text-xs leading-5 text-[#8E5915]">
          <TriangleAlert size={17} className="shrink-0" aria-hidden="true" />
          <p><strong>Development preview:</strong> Records and actions are simulated. Changes affect this dashboard only and reset when you reload or leave the page.</p>
        </div>
        {message && <div role="status" className="sticky top-0 z-10 flex items-start justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800"><span>{message}</span><button type="button" className="font-bold underline" onClick={() => setMessage("")}>Dismiss</button></div>}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Active Users" value={users.filter((user) => user.accountStatus === "Active").length} icon={Users} color="text-green-700" />
          <Stat label="Pending Verifications" value={pendingUsers.length} icon={ShieldCheck} color="text-[#B8750D]" />
          <Stat label="Available Listings" value={listings.filter((listing) => listing.status === "Available").length} icon={Building2} color="text-[#8E5915]" />
          <Stat label="Pending Reports" value={reports.filter((report) => report.status === "Pending").length} icon={Flag} color="text-red-700" />
        </div>

        <Section title="User Verification Queue" description="Review Seeker COR and Keeper ID submissions." icon={ShieldCheck} headers={["Applicant", "Role", "Document", "Status", "Actions"]} empty={!pendingUsers.length} emptyMessage="No user documents awaiting verification.">
          {pendingUsers.map((user) => <tr key={user.id}>
            <td className={cell}><p className="font-bold">{fullName(user)}</p><p className="text-xs">{user.username}</p><p className="text-xs">{user.email}</p></td>
            <td className={cell}>{roleName(user)}</td>
            <td className={cell}><p>{user.role === "keeper" ? "Valid ID" : "PUP COR"}</p><p className="text-xs text-[#5A5248]">No mock document file</p></td>
            <td className={cell}><Status value="Pending" /></td>
            <td className={cell}><div className="flex flex-wrap gap-2"><Action tone="success" onClick={() => verify(user, true)}>Approve</Action><Action tone="danger" onClick={() => verify(user, false)}>Reject</Action></div></td>
          </tr>)}
        </Section>

        <Section title="Tenant Review Verification" description="Review and validate submitted tenancy proof." icon={Star} headers={["Review ID", "Listing", "Reviewer", "Rating and Comment", "Proof", "Decision"]} empty={!pendingReviews.length} emptyMessage="No tenant reviews awaiting verification.">
          {pendingReviews.map((review) => <tr key={review.id}>
            <td className={cell}>#{review.id}</td><td className={cell}>{listingById(review.listingId)?.title ?? "Unknown listing"}</td>
            <td className={cell}><p className="font-bold">{review.reviewerName}</p><p className="text-xs">{review.tenantStatus} tenant</p></td>
            <td className={cell}><p className="font-bold text-[#8E5915]">{review.rating}/5 ★</p><p className="mt-1 min-w-[140px] text-xs leading-5">{review.comment}</p></td>
            <td className={cell}><span className="text-xs">No mock proof file</span></td>
            <td className={cell}><div className="flex flex-wrap gap-2"><Action tone="success" onClick={() => moderateReview(review, "Verified")}>Accept as Verified</Action><Action tone="neutral" onClick={() => moderateReview(review, "Unverified")}>Mark Unverified</Action></div></td>
          </tr>)}
        </Section>

        <Section title="Listing Fraud Reports" description="Review reported dormitory listings." icon={Flag} headers={["Report ID", "Listing", "Keeper", "Reporter", "Reason", "Status", "Actions"]} empty={!reports.length} emptyMessage="No listing reports submitted.">
          {reports.map((report) => {
            const listing = listingById(report.listingId);
            const keeper = users.find((user) => user.id === listing?.keeper.id);
            return <tr key={report.id}>
              <td className={cell}>#{report.id}</td><td className={cell}><p className="font-bold">{listing?.title ?? "Unknown listing"}</p><div className="mt-1"><Status value={listing?.status ?? "Unknown"} /></div></td>
              <td className={cell}><p>{listing?.keeper.name ?? "Unknown"}</p><div className="mt-1"><Status value={keeper?.accountStatus ?? "Unknown"} /></div></td>
              <td className={cell}>{report.reporter}</td><td className={cell}><p className="min-w-[130px] text-xs leading-5">{report.reason}</p></td><td className={cell}><Status value={report.status} /></td>
              <td className={cell}>{report.status === "Pending" ? <div className="flex flex-wrap gap-2"><Action tone="danger" disabled={!listing || !keeper} onClick={() => resolveReport(report, "Confirmed Fraud")}>Confirm Fraud</Action><Action tone="neutral" onClick={() => resolveReport(report, "Dismissed")}>Dismiss</Action></div> : <span className="text-xs">Resolved</span>}</td>
            </tr>;
          })}
        </Section>

        <Section title="User Accounts Management" description="Manage user verification and account status." icon={Users} headers={["Name", "Username", "Role", "Verification", "Account Status", "Change Status"]} empty={!users.length} emptyMessage="No user accounts available.">
          {users.map((user) => <tr key={user.id}>
            <td className={cell}><p className="font-bold">{fullName(user)}</p><p className="text-xs">{user.email}</p></td><td className={cell}>{user.username}</td><td className={cell}>{roleName(user)}</td>
            <td className={cell}><Status value={user.isVerified ? "Verified" : user.hasUploadedDocument ? "Pending" : "Unverified"} /></td><td className={cell}><Status value={user.accountStatus} /></td>
            <td className={cell}><AccountControl key={`${user.id}-${user.accountStatus}`} user={user} onSave={(status) => changeAccount(user, status)} /></td>
          </tr>)}
        </Section>
      </div>
      <ConfirmDialog open={Boolean(pending)} title={pending?.title ?? ""} subtitle={pending?.subtitle ?? ""}
        icon={pending?.danger ? <TriangleAlert size={20} /> : <ShieldCheck size={20} />}
        iconTone={pending?.danger ? "danger" : "primary"}
        items={pending ? [{ label: "Selected record", value: pending.target, bold: true }, { label: "Action", value: pending.label }] : []}
        confirmLabel={pending?.label ?? "Confirm"} confirmVariant={pending?.danger ? "danger" : "primary"}
        onEdit={() => setPending(null)} onConfirm={confirm} />
    </div>
  );
}
