import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  ShieldCheck,
  Building2,
  Flag,
  Star,
  TriangleAlert,
  LogOut,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import ConfirmDialog from "../../components/ConfirmDialog";
import { useSession } from "../../context/session";
import { playButtonSound } from "../../utils/buttonSound";

const ACCOUNT_STATUSES = ["Active", "Suspended", "Banned"];

const fullName = (user) => `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || user.username;
const roleName = (user) => (user.role === "keeper" ? "Keeper" : "Seeker");
const cell = "px-4 py-3 align-top";

function Status({ value }) {
  const color = ["Active", "Verified", "Available", "Dismissed"].includes(value)
    ? "bg-green-100 text-green-800"
    : ["Banned", "Confirmed Fraud", "Taken Down"].includes(value)
      ? "bg-red-100 text-red-800"
      : "bg-amber-100 text-amber-900";
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${color}`}>
      {value}
    </span>
  );
}

function Action({ children, onClick, tone = "primary", disabled = false }) {
  const colors = {
    primary: "border-[#B8750D] bg-linear-to-b from-[#FFF0A6] via-[#F4B315] to-[#E59312] text-[#1A141A]",
    success: "border-green-200 bg-green-100 text-green-800 hover:bg-green-200",
    danger: "border-red-200 bg-red-100 text-red-800 hover:bg-red-200",
    neutral: "border-[#D3AF85] bg-[#FFFCF5] text-[#8E5915] hover:bg-[#FFF3D0]",
  };
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        playButtonSound();
        onClick();
      }}
      className={`min-h-10 rounded-lg border px-3 py-2 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E5915] disabled:cursor-not-allowed disabled:opacity-50 ${colors[tone]}`}
    >
      {children}
    </button>
  );
}

function Stat({ label, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-[#D3AF85]/40 bg-[#FFFCF5] p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-[#423738]">{label}</span>
        <span className="shrink-0 rounded-xl bg-[#F4B315]/15 p-3">
          <Icon size={22} className={color} aria-hidden="true" />
        </span>
      </div>
      <p className={`mt-3 font-barlow text-4xl font-extrabold ${color}`}>{value}</p>
    </div>
  );
}

function Section({ title, description, icon: Icon, headers, empty, emptyMessage, children }) {
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-[#D3AF85]/40 bg-[#FFFCF5] shadow-sm">
      <div className="flex items-start gap-3 border-b border-[#D3AF85]/40 p-4 sm:p-5">
        <span className="shrink-0 rounded-xl bg-[#F4B315]/15 p-3">
          <Icon size={22} className="text-[#8E5915]" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-barlow text-xl font-bold">{title}</h2>
          <p className="text-sm text-[#5A5248]">{description}</p>
        </div>
      </div>
      {empty ? (
        <p className="p-6 text-center text-sm text-[#5A5248]">{emptyMessage}</p>
      ) : (
        <>
          <div className="mx-4 my-4 rounded-lg border border-[#D3AF85]/40 bg-[#FFF6DE] px-3 py-3 lg:hidden">
            <p className="text-center text-xs font-medium leading-5 text-[#8E5915]">
              ← Swipe sideways to view more columns →
            </p>
          </div>
          <div
            className="w-full overflow-x-auto focus-visible:outline-2 focus-visible:outline-[#8E5915]"
            tabIndex={0}
            role="region"
            aria-label={`${title} table`}
          >
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-[#FFF3D0] text-[#8E5915]">
                <tr>
                  {headers.map((header) => (
                    <th key={header} scope="col" className="px-4 py-3 text-xs font-bold uppercase">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D3AF85]/30 text-[#423738]">{children}</tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

function AccountControl({ user, disabled, onSave }) {
  const [status, setStatus] = useState(user.accountStatus);
  return (
    <div className="flex items-center gap-2">
      <select
        aria-label={`Account status for ${user.username}`}
        value={status}
        disabled={disabled}
        onChange={(event) => setStatus(event.target.value)}
        className="min-h-10 rounded-lg border border-[#D3AF85] bg-[#FFFCF5] px-2 text-sm disabled:opacity-50"
      >
        {ACCOUNT_STATUSES.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
      <Action disabled={disabled || status === user.accountStatus} onClick={() => onSave(status)}>
        Save
      </Action>
    </div>
  );
}

export default function AdminDashboard() {
  const { logout } = useSession();
  const navigate = useNavigate();

  const [data, setData] = useState({
    stats: { activeUsers: 0, pendingIds: 0, activeListings: 0, pendingReports: 0 },
    users: [],
    reviews: [],
    reports: [],
  });
  const [csrfToken, setCsrfToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [pending, setPending] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin.php", {
        method: "GET",
        credentials: "include",
        headers: { Accept: "application/json" },
      });
      const res = await response.json();
      if (!response.ok || res.ok === false) {
        throw new Error(res.error || "Failed to load admin dashboard data.");
      }
      if (res.csrfToken) {
        setCsrfToken(res.csrfToken);
      }
      setData({
        stats: res.stats ?? { activeUsers: 0, pendingIds: 0, activeListings: 0, pendingReports: 0 },
        users: Array.isArray(res.users) ? res.users : [],
        reviews: Array.isArray(res.reviews) ? res.reviews : [],
        reports: Array.isArray(res.reports) ? res.reports : [],
      });
    } catch (err) {
      setError(err.message || "Failed to load admin dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const { stats, users, reviews, reports } = data;
  const pendingUsers = users.filter((user) => !user.isVerified && user.hasUploadedDocument);

  async function handleLogout() {
    playButtonSound();
    if (typeof logout === "function") {
      await logout();
    }
    navigate("/", { replace: true });
  }

  function ask(title, target, subtitle, label, payload, danger = false) {
    setPending({ title, target, subtitle, label, payload, danger });
  }

  function verify(user, approved) {
    ask(
      approved ? "Approve verification?" : "Reject verification?",
      fullName(user),
      approved
        ? "Approve the submitted document and activate this user's account."
        : user.role === "keeper"
          ? "Reject the ID, delete the file, and suspend this Keeper until a valid ID is resubmitted."
          : "Reject the COR, delete the file, and require this Seeker to resubmit a valid COR.",
      approved ? "Approve" : "Reject",
      {
        action: approved ? "approve_id" : "reject_id",
        target_user_id: user.id,
      },
      !approved,
    );
  }

  function moderateReview(review, value) {
    ask(
      "Confirm review decision?",
      `Review #${review.id} — ${review.reviewerName}`,
      `Mark this tenant review as ${value}.`,
      value === "Verified" ? "Accept" : "Mark Unverified",
      {
        action: "moderate_review",
        review_id: review.id,
        decision: value,
      },
    );
  }

  function resolveReport(report, value) {
    const fraud = value === "Confirmed Fraud";
    ask(
      fraud ? "Confirm fraud?" : "Dismiss report?",
      report.listingTitle || `Report #${report.id}`,
      fraud
        ? "The listing will be taken down. The Keeper account will not be banned automatically."
        : "The report will be dismissed without changing the listing or Keeper account.",
      fraud ? "Confirm Fraud" : "Dismiss",
      {
        action: "resolve_report",
        report_id: report.id,
        listing_id: report.listingId,
        keeper_id: report.keeperId,
        resolution: value,
      },
      fraud,
    );
  }

  function changeAccount(user, status) {
    ask(
      "Update account status?",
      fullName(user),
      `Change this user's account status to ${status}.`,
      "Save Changes",
      {
        action: "update_user_status",
        target_user_id: user.id,
        new_status: status,
      },
      status !== "Active",
    );
  }

  async function confirm() {
    if (!pending || submitting) return;
    playButtonSound();
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/admin.php", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
        },
        body: JSON.stringify(pending.payload),
      });
      const res = await response.json();
      if (!response.ok || res.ok === false) {
        throw new Error(res.error || "Failed to execute admin action.");
      }
      setMessage(res.message || "Action completed.");
      setPending(null);
      await loadDashboard();
    } catch (err) {
      setError(err.message || "Failed to execute admin action.");
      setPending(null);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen w-full min-w-0 bg-[#FFF9E8] font-manrope text-[#1A141A]">
      <header className="border-b border-[#D3AF85]/40 bg-[#FFFCF5] px-5 py-5 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-barlow text-3xl font-extrabold">Admin Dashboard</h1>
            <p className="mt-1 text-sm text-[#5A5248]">
              Manage users, account verifications, reviews, and listing reports.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                playButtonSound();
                loadDashboard();
              }}
              disabled={loading}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#D3AF85] bg-[#FFFCF5] px-3.5 py-2 text-xs font-bold text-[#8E5915] hover:bg-[#FFF3D0] disabled:opacity-50"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} aria-hidden="true" />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-800 hover:bg-red-100"
            >
              <LogOut size={16} aria-hidden="true" />
              Log out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl min-w-0 space-y-5 p-4 sm:p-6 lg:p-8">
        {error && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
          >
            <span>{error}</span>
            <button type="button" className="font-bold underline" onClick={() => setError("")}>
              Dismiss
            </button>
          </div>
        )}

        {message && (
          <div
            role="status"
            className="sticky top-0 z-10 flex items-start justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800"
          >
            <span>{message}</span>
            <button type="button" className="font-bold underline" onClick={() => setMessage("")}>
              Dismiss
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Active Users" value={stats.activeUsers} icon={Users} color="text-green-700" />
          <Stat label="Pending Verifications" value={stats.pendingIds} icon={ShieldCheck} color="text-[#B8750D]" />
          <Stat label="Available Listings" value={stats.activeListings} icon={Building2} color="text-[#8E5915]" />
          <Stat label="Pending Reports" value={stats.pendingReports} icon={Flag} color="text-red-700" />
        </div>

        <Section
          title="User Verification Queue"
          description="Review Seeker COR and Keeper ID submissions."
          icon={ShieldCheck}
          headers={["Applicant", "Role", "Document", "Status", "Actions"]}
          empty={!loading && !pendingUsers.length}
          emptyMessage="No user documents awaiting verification."
        >
          {pendingUsers.map((user) => (
            <tr key={user.id}>
              <td className={cell}>
                <p className="font-bold">{fullName(user)}</p>
                <p className="text-xs">{user.username}</p>
                <p className="text-xs">{user.email}</p>
              </td>
              <td className={cell}>{roleName(user)}</td>
              <td className={cell}>
                <p>{user.idType}</p>
                {user.documentUrl ? (
                  <a
                    href={user.documentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-[#8E5915] underline hover:text-[#E59312]"
                  >
                    {user.role === "keeper" ? "View ID File" : "View PUP COR"}
                    <ExternalLink size={12} />
                  </a>
                ) : (
                  <p className="text-xs text-[#5A5248]">File unavailable</p>
                )}
              </td>
              <td className={cell}>
                <Status value={user.accountStatus} />
              </td>
              <td className={cell}>
                <div className="flex flex-wrap gap-2">
                  <Action tone="success" disabled={submitting} onClick={() => verify(user, true)}>
                    Approve
                  </Action>
                  <Action tone="danger" disabled={submitting} onClick={() => verify(user, false)}>
                    Reject
                  </Action>
                </div>
              </td>
            </tr>
          ))}
        </Section>

        <Section
          title="Tenant Review Verification"
          description="Review and validate submitted tenancy proof."
          icon={Star}
          headers={["Review ID", "Listing", "Reviewer", "Rating and Comment", "Proof", "Decision"]}
          empty={!loading && !reviews.length}
          emptyMessage="No tenant reviews awaiting verification."
        >
          {reviews.map((review) => (
            <tr key={review.id}>
              <td className={cell}>#{review.id}</td>
              <td className={cell}>{review.listingTitle || "Unknown listing"}</td>
              <td className={cell}>
                <p className="font-bold">{review.reviewerName}</p>
                <p className="text-xs">{review.tenantStatus} tenant</p>
              </td>
              <td className={cell}>
                <p className="font-bold text-[#8E5915]">{review.rating}/5 ★</p>
                <p className="mt-1 min-w-[140px] text-xs leading-5">{review.comment}</p>
              </td>
              <td className={cell}>
                {review.proofUrl ? (
                  <a
                    href={review.proofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#8E5915] underline hover:text-[#E59312]"
                  >
                    View Proof Photo
                    <ExternalLink size={12} />
                  </a>
                ) : (
                  <span className="text-xs text-[#5A5248]">No proof attached</span>
                )}
              </td>
              <td className={cell}>
                <div className="flex flex-wrap gap-2">
                  <Action
                    tone="success"
                    disabled={submitting}
                    onClick={() => moderateReview(review, "Verified")}
                  >
                    Accept as Verified
                  </Action>
                  <Action
                    tone="neutral"
                    disabled={submitting}
                    onClick={() => moderateReview(review, "Unverified")}
                  >
                    Mark Unverified
                  </Action>
                </div>
              </td>
            </tr>
          ))}
        </Section>

        <Section
          title="Listing Fraud Reports"
          description="Review reported dormitory listings."
          icon={Flag}
          headers={["Report ID", "Listing", "Keeper", "Reporter", "Reason", "Status", "Actions"]}
          empty={!loading && !reports.length}
          emptyMessage="No listing reports submitted."
        >
          {reports.map((report) => (
            <tr key={report.id}>
              <td className={cell}>#{report.id}</td>
              <td className={cell}>
                <p className="font-bold">{report.listingTitle || "Unknown listing"}</p>
                <div className="mt-1">
                  <Status value={report.listingStatus || "Unknown"} />
                </div>
              </td>
              <td className={cell}>
                <p>{report.keeperName || "Unknown"}</p>
                <div className="mt-1">
                  <Status value={report.keeperStatus || "Unknown"} />
                </div>
              </td>
              <td className={cell}>{report.reporter}</td>
              <td className={cell}>
                <p className="min-w-[130px] text-xs leading-5">{report.reason}</p>
              </td>
              <td className={cell}>
                <Status value={report.status} />
              </td>
              <td className={cell}>
                {report.status === "Pending" ? (
                  <div className="flex flex-wrap gap-2">
                    <Action
                      tone="danger"
                      disabled={submitting}
                      onClick={() => resolveReport(report, "Confirmed Fraud")}
                    >
                      Confirm Fraud
                    </Action>
                    <Action
                      tone="neutral"
                      disabled={submitting}
                      onClick={() => resolveReport(report, "Dismissed")}
                    >
                      Dismiss
                    </Action>
                  </div>
                ) : (
                  <span className="text-xs">Resolved</span>
                )}
              </td>
            </tr>
          ))}
        </Section>

        <Section
          title="User Accounts Management"
          description="Manage user verification and account status."
          icon={Users}
          headers={["Name", "Username", "Role", "Verification", "Account Status", "Change Status"]}
          empty={!loading && !users.length}
          emptyMessage="No user accounts available."
        >
          {users.map((user) => (
            <tr key={user.id}>
              <td className={cell}>
                <p className="font-bold">{fullName(user)}</p>
                <p className="text-xs">{user.email}</p>
              </td>
              <td className={cell}>{user.username}</td>
              <td className={cell}>{roleName(user)}</td>
              <td className={cell}>
                <Status
                  value={
                    user.isVerified
                      ? "Verified"
                      : user.hasUploadedDocument
                        ? "Pending"
                        : "Unverified"
                  }
                />
              </td>
              <td className={cell}>
                <Status value={user.accountStatus} />
              </td>
              <td className={cell}>
                <AccountControl
                  key={`${user.id}-${user.accountStatus}`}
                  user={user}
                  disabled={submitting}
                  onSave={(status) => changeAccount(user, status)}
                />
              </td>
            </tr>
          ))}
        </Section>
      </div>

      <ConfirmDialog
        open={Boolean(pending)}
        title={pending?.title ?? ""}
        subtitle={pending?.subtitle ?? ""}
        icon={pending?.danger ? <TriangleAlert size={20} /> : <ShieldCheck size={20} />}
        iconTone={pending?.danger ? "danger" : "primary"}
        items={
          pending
            ? [
                { label: "Selected record", value: pending.target, bold: true },
                { label: "Action", value: pending.label },
              ]
            : []
        }
        confirmLabel={submitting ? "Saving..." : (pending?.label ?? "Confirm")}
        confirmVariant={pending?.danger ? "danger" : "primary"}
        onEdit={() => !submitting && setPending(null)}
        onConfirm={confirm}
      />
    </div>
  );
}