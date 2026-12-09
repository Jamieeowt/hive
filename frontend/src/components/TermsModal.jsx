import { useEffect, useRef, useCallback } from "react";
import HiveButton from "./HiveButton";
import { playButtonSound } from "../utils/buttonSound";

export default function TermsModal({ onClose }) {
  const modalRef = useRef(null);
  const previousFocusRef = useRef(null);

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  useEffect(() => {
    previousFocusRef.current = document.activeElement;

    modalRef.current?.querySelector(
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )?.focus();

    return () => {
      previousFocusRef.current?.focus();
    };
  }, []);

  useEffect(() => {
    const modal = modalRef.current;

    const getFocusableElements = () =>
      modal?.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        handleClose();
        return;
      }

      if (event.key === "Tab") {
        const elements = getFocusableElements();

        if (!elements?.length) return;

        const first = elements[0];
        const last = elements[elements.length - 1];
        const focusIsInside = modal?.contains(document.activeElement);

        if (event.shiftKey) {
          if (!focusIsInside || document.activeElement === first) {
            event.preventDefault();
            last.focus();
          }
        } else {
          if (!focusIsInside || document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleClose]);

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-[#1A141A]/60 px-4 py-6 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="terms-title"
        className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#D3AF85]/60 bg-[#FFF9E8] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* modal header */}
        <div className="flex items-center justify-between border-b border-[#D3AF85]/50 px-6 py-5 sm:px-8">
          <div>
            <h2 className="font-poppins text-lg font-bold text-[#1A141A] sm:text-xl">
              Terms & Conditions
            </h2>
            <p className="mt-1 font-manrope text-xs text-[#8E5915]">
              HIVE Legal & Data Privacy
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close terms and conditions"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-2xl text-[#423738] transition hover:bg-[#D3AF85]/30 hover:text-[#1A141A]"
          >
            &times;
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-6 font-manrope text-sm leading-7 text-[#423738] sm:px-8">
          {/* document header */}
          <div className="mb-6 border-b-2 border-[#D3AF85]/40 pb-5">
            <span className="inline-block rounded-full bg-[#F4B315]/20 px-3 py-1 text-xs font-bold text-[#8E5915]">
              Policy Version v1.0
            </span>

            <h3
              id="terms-title"
              className="mt-3 font-poppins text-xl font-bold text-[#1A141A] sm:text-2xl"
            >
              Terms & Conditions and Data Privacy Policy
            </h3>

            <p className="mt-2 text-xs text-[#8E5915]">
              Effective Date: November 30, 2026
            </p>
            <p className="text-xs text-[#8E5915]">
              Sta. Mesa, Manila Housing & Roommate Platform
            </p>
          </div>

          {/* Table of Contents */}
          <div className="mb-8 rounded-xl border border-[#D3AF85]/50 bg-[#D3AF85]/10 p-4">
            <p className="mb-2 font-poppins font-bold text-[#1A141A]">
              Jump to:
            </p>

            <div className="flex flex-col gap-1.5 text-sm font-semibold text-[#8E5915]">
              <a href="#terms" className="hover:underline">
                Part I: Terms & Conditions
              </a>
              <a href="#privacy" className="hover:underline">
                Part II: Data Privacy Policy (RA 10173)
              </a>
              <a href="#verification" className="hover:underline">
                Verification & Document Retention
              </a>
              <a href="#rights" className="hover:underline">
                Your Data Privacy Rights
              </a>
            </div>
          </div>

          {/* PART I */}
          <h3
            id="terms"
            className="mb-5 border-b border-[#D3AF85]/60 pb-2 font-poppins text-lg font-bold text-[#8E5915]"
          >
            Part I: Terms & Conditions
          </h3>

          {/* 1. Acceptance */}
          <section className="mb-6">
            <h4 className="mb-2 font-poppins font-bold text-[#1A141A]">
              1. Acceptance of Terms
            </h4>

            <p>
              By creating an account, uploading verification documents, or using{" "}
              <strong>HIVE</strong> (&quot;the Platform&quot;), you agree to be
              bound by these Terms & Conditions and our Data Privacy Policy. If
              you do not agree to these terms, you must not register or submit
              personal documents on the Platform.
            </p>
          </section>

          {/* 2. Platform Scope */}
          <section className="mb-6">
            <h4 className="mb-2 font-poppins font-bold text-[#1A141A]">
              2. Platform Scope & Role Disclaimer
            </h4>

            <p>
              HIVE is a student-oriented housing discovery and roommate matching
              platform serving the Polytechnic University of the Philippines
              (PUP) Sta. Mesa community.
            </p>

            <ul className="mt-2 list-disc space-y-2 pl-6">
              <li>
                <strong>Intermediary Only:</strong> HIVE connects student
                <em> Seekers</em> with verified property <em>Keepers</em>
                (lessors and sharers) and potential roommates (<em>Beesties</em>
                ). HIVE does not own, manage, inspect, or lease any listed
                condominium units, apartments, or bedspaces.
              </li>

              <li>
                <strong>Off-Platform Agreements:</strong> All ocular visits,
                lease contracts, security deposits, advance payments, and
                utility arrangements are negotiated directly between Seekers and
                Keepers. Users are responsible for verifying property conditions
                and written lease terms before transferring funds.
              </li>
            </ul>
          </section>

          {/* 3. User Roles */}
          <section className="mb-6">
            <h4 className="mb-2 font-poppins font-bold text-[#1A141A]">
              3. User Roles & Account Verification
            </h4>

            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Seekers (PUP Students):</strong> Must provide accurate
                personal details and upload a valid{" "}
                <strong>PUP Certificate of Registration (COR)</strong> or
                student ID to unlock messaging, room reviews, and Beestie Finder
                features.
              </li>

              <li>
                <strong>Keepers (Lessors / Sharers):</strong> Must upload a
                valid government-issued or institutional ID for administrator
                review before publishing room listings.
              </li>

              <li>
                <strong>One Account Policy:</strong> Users must maintain
                accurate account information and may not impersonate another
                student, landlord, or administrator.
              </li>
            </ul>
          </section>

          {/* 4. Listing Standards */}
          <section className="mb-6">
            <h4 className="mb-2 font-poppins font-bold text-[#1A141A]">
              4. Listing Standards & Standardized Locations
            </h4>

            <p>
              To prevent misleading advertisements and duplicate entries around
              Sta. Mesa, Keepers must select from HIVE&apos;s approved
              residential buildings and streets and provide truthful pricing,
              monthly rent, association dues, utility inclusions, tenant limits,
              and authentic room photographs.
            </p>
          </section>

          {/* 5. Prohibited Conduct */}
          <section className="mb-6">
            <h4 className="mb-2 font-poppins font-bold text-[#1A141A]">
              5. Prohibited Conduct
            </h4>

            <p>
              Users strictly agree <strong>not</strong> to:
            </p>

            <ul className="mt-2 list-disc space-y-2 pl-6">
              <li>
                Submit forged, altered, or stolen PUP CORs, government IDs, or
                proof-of-stay receipts.
              </li>

              <li>
                Post fraudulent, bait-and-switch, or discriminatory room
                listings.
              </li>

              <li>
                Harass, spam, defraud, or solicit off-platform advance fees from
                Seekers or Keepers via HIVE Messages or Beestie Finder.
              </li>

              <li>
                Publish another person&apos;s private phone number, home unit
                number, or sensitive personal data in public bios or room
                descriptions.
              </li>

              <li>
                Attempt to bypass security controls, scrape user records, or
                misuse the BuzzBot AI assistant.
              </li>
            </ul>
          </section>

          {/* 6. Reviews and Moderation */}
          <section className="mb-8">
            <h4 className="mb-2 font-poppins font-bold text-[#1A141A]">
              6. Reviews, Reporting & Moderation
            </h4>

            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Verified Tenant Reviews:</strong> Room reviews require
                proof-of-stay documentation and remain pending until verified by
                a HIVE Administrator.
              </li>

              <li>
                <strong>Enforcement:</strong> HIVE reserves the right to reject
                verification documents, take down non-compliant listings, remove
                abusive messages, or suspend accounts that violate these Terms.
              </li>
            </ul>
          </section>

          {/* PART II */}
          <h3
            id="privacy"
            className="mb-5 border-b border-[#D3AF85]/60 pb-2 font-poppins text-lg font-bold text-[#8E5915]"
          >
            Part II: Data Privacy Policy (Republic Act No. 10173)
          </h3>

          {/* Privacy Callout */}
          <div className="mb-6 rounded-lg border-l-4 border-[#E59312] bg-[#F4B315]/15 px-4 py-3 text-sm text-[#8E5915]">
            <strong>Philippine Data Privacy Act Compliance:</strong>
            <p className="mt-1">
              HIVE processes personal and sensitive personal information in
              accordance with{" "}
              <strong>Republic Act No. 10173 (Data Privacy Act of 2012)</strong>
              , its Implementing Rules and Regulations, and National Privacy
              Commission (NPC) guidelines.
            </p>
          </div>

          {/* 7. Personal Information */}
          <section className="mb-6">
            <h4 className="mb-2 font-poppins font-bold text-[#1A141A]">
              7. Personal Information We Collect
            </h4>

            <p>
              Depending on your role and platform activity, HIVE collects the
              following categories of data:
            </p>

            <ul className="mt-2 list-disc space-y-2 pl-6">
              <li>
                <strong>Account & Identity Data:</strong> Full name, username,
                email address, contact number, sex, and encrypted password hash.
              </li>

              <li>
                <strong>Sensitive Verification Documents:</strong> Uploaded PUP
                Certificate of Registration (COR) or valid IDs (for account
                verification), and lease/billing receipts (for verified tenant
                reviews).
              </li>

              <li>
                <strong>Housing & Roommate Preferences:</strong> Room listings,
                photos, monthly budget ranges, preferred roommate sex, preset
                avatar selection, and voluntary &quot;About Me&quot; bios in
                Beestie Finder.
              </li>

              <li>
                <strong>Communications & Activity Logs:</strong> Direct messages
                in HIVE Chat, listing reports, last-active timestamps (used to
                trigger offline email notifications), and session queries sent
                to BuzzBot AI.
              </li>
            </ul>
          </section>

          {/* 8. Purpose and Legal Basis */}
          <section className="mb-6">
            <h4 className="mb-2 font-poppins font-bold text-[#1A141A]">
              8. Purpose & Legal Basis for Processing
            </h4>

            <p>
              We collect and process your information based on your explicit
              consent upon registration and our legitimate interest in
              maintaining a safe student housing community, strictly for the
              following purposes:
            </p>

            <ul className="mt-2 list-disc space-y-2 pl-6">
              <li>
                Verifying that Seekers are legitimate PUP students and Keepers
                are authentic property lessors/sharers.
              </li>

              <li>
                Enabling filtered room searches, roommate matching, and in-app
                messaging without exposing Seekers&apos; private email addresses
                or phone numbers in public Beestie cards.
              </li>

              <li>
                Sending transactional email notifications (such as offline
                message alerts via Brevo SMTP).
              </li>

              <li>
                Investigating user reports, preventing fraud, and moderating
                listings and reviews.
              </li>
            </ul>
          </section>

          {/* 9. Security, Storage, Retention */}
          <section className="mb-6">
            <h4
              id="verification"
              className="mb-2 font-poppins font-bold text-[#1A141A]"
            >
              9. Document Security, Storage & Retention
            </h4>

            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Private Cloud Storage:</strong> Sensitive verification
                documents (CORs, valid IDs, and review proofs) and listing
                photos are stored in private, non-public object storage (
                <strong>Cloudflare R2</strong>) and accessed exclusively via
                time-limited signed URLs restricted to authorized HIVE
                Administrators.
              </li>

              <li>
                <strong>Third-Party Processors:</strong> HIVE uses Cloudflare R2
                for encrypted file storage, Brevo SMTP for transactional email
                delivery, and Google Gemini API for BuzzBot room recommendations
                (only active public listing metadata and your chat prompt are
                sent to BuzzBot—never your ID/COR documents or password).
              </li>

              <li>
                <strong>Data Retention:</strong> Verification documents are
                retained only while your account remains active or as required
                to resolve disputes and moderation audits. Upon account deletion
                request, your personal profile and stored verification files are
                permanently purged from our database and cloud storage.
              </li>
            </ul>
          </section>

          {/* 10. Data Subject Rights */}
          <section className="mb-6">
            <h4
              id="rights"
              className="mb-2 font-poppins font-bold text-[#1A141A]"
            >
              10. Your Rights as a Data Subject
            </h4>

            <p>
              Under the Philippine Data Privacy Act of 2012, you have the right
              to:
            </p>

            <ul className="mt-2 list-disc space-y-2 pl-6">
              <li>
                <strong>Be Informed & Access:</strong> View the personal profile
                data, roommate profile, and listings associated with your
                account in <em>Settings</em>.
              </li>

              <li>
                <strong>Rectification:</strong> Update inaccurate profile
                details, contact information, or roommate preferences at any
                time.
              </li>

              <li>
                <strong>Erasure or Blocking:</strong> Deactivate your Beestie
                profile, archive your listings, or request full deletion of your
                account and uploaded verification documents.
              </li>

              <li>
                <strong>Withdraw Consent:</strong> Withdraw consent to data
                processing by discontinuing use of the Platform and requesting
                account closure.
              </li>
            </ul>
          </section>

          {/* 11. Updates and Contact */}
          <section className="mb-6">
            <h4 className="mb-2 font-poppins font-bold text-[#1A141A]">
              11. Policy Updates & Contact
            </h4>

            <p>
              HIVE may update these Terms & Conditions and Data Privacy Policy
              as platform features evolve. Material updates will carry a new
              version number and effective date. For data privacy inquiries,
              document deletion requests, or moderation concerns, please contact
              the HIVE System Administration team through the Platform&apos;s
              support channels.
            </p>
          </section>

          {/* document footer */}
          <div className="mt-8 border-t border-[#D3AF85]/60 pt-5 text-center">
            <p className="font-poppins font-bold tracking-widest text-[#8E5915]">
              HIVE
            </p>

            <p className="mt-1 text-xs text-[#8E5915]">
              HIVE Platform • Policy v1.0 (November 30, 2026)
            </p>
          </div>
        </div>

        {/* modal footer */}
        <div className="border-t border-[#D3AF85]/50 bg-[#FFF9E8] px-6 py-4 sm:px-8">
          <HiveButton
            type="button"
            onClick={() => {
              playButtonSound();
              handleClose();
            }}
            className="w-full"
          >
            Close
          </HiveButton>
        </div>
      </div>
    </div>
  );
}
