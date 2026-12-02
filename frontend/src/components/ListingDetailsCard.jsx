import { Check } from "lucide-react";
import { formatPesoWhole } from "../utils/formatters";

// One row of the "Unit & Payment Details" table.
// On phones the label sits above the value, on larger screens side by side.
function DetailRow({ label, children }) {
  return (
    <div className="grid grid-cols-1 gap-0.5 border-b border-[#D3AF85]/30 py-2.5 last:border-b-0 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-4">
      <dt className="font-manrope text-sm font-semibold text-[#423738]">
        {label}
      </dt>
      <dd className="font-manrope text-sm text-[#1A141A]">{children}</dd>
    </div>
  );
}

// A row of small rounded chips with a check mark (inclusions, house rules).
function ChipList({ label, items, emptyText }) {
  if (items.length === 0) {
    return <p className="font-manrope text-sm text-[#5A5248]">{emptyText}</p>;
  }

  return (
    <ul aria-label={label} className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li
          key={item}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#D3AF85]/50 bg-white px-3 py-1.5 font-manrope text-xs font-semibold text-[#423738]"
        >
          <Check
            size={13}
            strokeWidth={3}
            aria-hidden="true"
            className="text-[#8E5915]"
          />
          {item}
        </li>
      ))}
    </ul>
  );
}

const yesNo = (value) => (value ? "Yes" : "No");

// The "About this Hive" card.  listing = one item from mockListings.js
export default function ListingDetailsCard({ listing }) {
  return (
    <section
      aria-labelledby="about-hive-title"
      className="rounded-2xl border border-[#D3AF85]/40 bg-[#FFFCF5] p-4 shadow-[0_8px_24px_rgba(66,55,56,0.08)] sm:p-5"
    >
      <h2
        id="about-hive-title"
        className="font-barlow text-xl font-bold text-[#1A141A]"
      >
        About this Hive
      </h2>

      {listing.description && (
        <p className="mt-2 font-manrope text-sm leading-6 text-[#423738]">
          {listing.description}
        </p>
      )}

      {/* Unit & payment details */}
      <h3 className="mt-5 font-barlow text-base font-bold text-[#8E5915]">
        Unit &amp; Payment Details
      </h3>

      <dl className="mt-1">
        <DetailRow label="Monthly Rent">
          {formatPesoWhole(listing.monthlyRent)}
        </DetailRow>

        <DetailRow label="Association Dues">
          {formatPesoWhole(listing.assocDues)} / mo
        </DetailRow>

        <DetailRow label="Payment Terms">
          {listing.advanceMonths} Month(s) Advance, {listing.depositMonths}{" "}
          Month(s) Deposit
        </DetailRow>

        <DetailRow label="Furnishing">{listing.furnish}</DetailRow>

        <DetailRow label="Target Capacity / Tenants">
          {listing.noTenant} pax
        </DetailRow>

        <DetailRow label="Long-Term Stay">
          {listing.isLongTerm ? "Allowed" : "Not allowed"}
        </DetailRow>

        <DetailRow label="Utilities Included in Rent">
          <span className="whitespace-nowrap">
            Water: <strong>{yesNo(listing.waterIncluded)}</strong>
          </span>
          <span aria-hidden="true" className="mx-2 text-[#D3AF85]">
            |
          </span>
          <span className="whitespace-nowrap">
            Electricity: <strong>{yesNo(listing.electricityIncluded)}</strong>
          </span>
          <span aria-hidden="true" className="mx-2 text-[#D3AF85]">
            |
          </span>
          <span className="whitespace-nowrap">
            Wi-Fi: <strong>{yesNo(listing.wifiIncluded)}</strong>
          </span>
        </DetailRow>
      </dl>

      {/* Inclusions */}
      <h3 className="mb-2 mt-5 font-barlow text-base font-bold text-[#8E5915]">
        Inclusions &amp; Amenities
      </h3>
      <ChipList
        label="Inclusions and amenities"
        items={listing.inclusions}
        emptyText="No inclusions listed."
      />

      {/* House rules */}
      <h3 className="mb-2 mt-5 font-barlow text-base font-bold text-[#8E5915]">
        House Rules
      </h3>
      <ChipList
        label="House rules"
        items={listing.houseRules}
        emptyText="No house rules listed."
      />
    </section>
  );
}
