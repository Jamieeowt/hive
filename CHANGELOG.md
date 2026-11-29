# Changelog

All notable features, fixes, and architectural updates for **Hive** are documented in this file.

## [Unreleased]
* In-app messaging (`chat.php`) between Seekers and Keepers.
* Roommate finder and compatibility matching module.

---

## [v0.2.0] - 2026-11-30
### Added
* **BuzzBot AI Assistant Integration (`hives_hub.php`, `room_details.php`):** Embedded the floating `chatbot_widget.php` component across the main browsing hub and listing detail pages so guests and verified users can ask platform usage questions without leaving the page.

### Changed
* **Gemini Model Upgrade (`chatbot_api.php`):** Replaced the retired `gemini-2.0-flash` endpoint (shut down June 1, 2026, which caused `404 Model Not Found` errors) with `gemini-3.5-flash-lite`[cite: 2].
* **Expanded Response Token Budget (`chatbot_api.php`):** Increased `maxOutputTokens` from `500` to `1500` to prevent truncated or empty responses on multi-step guidance queries[cite: 2].

### Fixed
* **Chat Form Submission & Regex Compatibility (`chatbot_widget.php`):** Replaced the lookbehind italic regex in `formatBotText()` with a cross-browser compatible pattern and consolidated Enter-key submission handling to prevent full-page reloads when sending messages[cite: 3].

## [v0.1.1.2] - 2026-11-29
### Changed
* **Property Listing Photo Uploads (`post_listing.php`):** Migrated multi-photo room uploads from local disk storage (`uploads/listings/`) to Cloudflare R2 under the `listings/` prefix, with binary `finfo_file()` MIME type checks (`image/jpeg`, `image/png`, `image/webp`) and automated `deleteFromR2()` rollback cleanup if a database transaction fails.
* **Tenant Review Proof Uploads (`room_details.php`):** Migrated tenancy proof attachments (`proof_photo`) from `uploads/review_proofs/` to Cloudflare R2 under the `review_proofs/` prefix with binary MIME verification and rollback cleanup.
* **Presigned Listing Photo Rendering (`hives_hub.php`, `room_details.php`, `my_listings.php`):** Wrapped all listing cover images and room gallery photos in 60-minute `getR2SignedUrl()` links while preserving backward compatibility for legacy local `uploads/` files.

## [v0.1.1.1] - 2026-11-29
### Added
* **Cloudflare R2 Storage Helper (`r2_storage.php`):** Built a centralized S3-compatible storage layer (`getR2Client`, `uploadToR2`, `getR2SignedUrl`, `deleteFromR2`) supporting private bucket uploads, 15-minute temporary presigned view URLs, automated object deletion, and backward compatibility with legacy local `uploads/` paths.
* **Binary MIME Type Verification:** Added `finfo_file()` signature inspection in `register.php` and `settings.php` to verify uploaded JPG, PNG, and PDF documents prior to cloud upload.

### Changed
* **Registration & Account Settings Uploads (`register.php`, `settings.php`):** Migrated Seeker PUP COR and Keeper valid ID uploads/re-uploads from local XAMPP disk storage (`uploads/ids/`) to the private Cloudflare R2 `hive-uploads` bucket, and wrapped user document preview links in `getR2SignedUrl()`.* **Admin Moderation & Cleanup (`admin_dashboard.php`):** Wrapped pending verification document links (`id_document_url`) and review proof links (`proof_document_url`) in temporary 15-minute presigned R2 URLs, and added automated `deleteFromR2()` cleanup when rejecting submitted documents or rolling back failed database writes.

## [v0.1.1] - 2026-11-29
### Added 
* **Dependency Management (Composer):** Initialized `composer.json` and `composer.lock` and installed `aws/aws-sdk-php` in preparation for Cloudflare R2 object storage integration.* **Cloudflare R2 Secret Template:** Added placeholder R2 configuration constants (`R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_ENDPOINT`) to `config_secrets.example.php`.

### Changed
* **Git Ignore Rules (`.gitignore`):** Excluded `vendor/`, `node_modules/`, and `config_secrets.php` from version control to keep third-party packages and local API credentials out of the repository.

## [v0.1.0] - 2026-11-28 (Baseline Snapshot)
### Added
* **Authentication & Bot Protection:** Built `login.php`, `register.php`, and `turnstile_verify.php` integrating Cloudflare Turnstile siteverify via native PHP `cURL`.
* **Secrets Management:** Added `config_secrets.example.php` and updated `.gitignore` to keep local API keys (`config_secrets.php`) out of version control.
* **Admin Moderation Dashboard (`admin_dashboard.php`):**
  * Dashboard overview metrics (Active Users, Pending Verifications, Available Listings, Pending Reports).
  * Verification queue for approving or rejecting Seeker PUP CORs and Keeper Valid IDs.
  * Tenant review proof verification queue (`Verified` vs. `Unverified` badges).
  * Listing fraud report resolution (`Confirmed Fraud` auto-takedown and Keeper ban vs. `Dismissed`).
  * User account status controls (`Active`, `Suspended`, `Banned`).
* **Account Settings & Document Re-Upload (`settings.php`):**
  * Added profile editing (`first_name`, `last_name`, `contact_no`, `sex`).
  * Added role and document verification status badges (`Verified`, `Pending Review`, `Rejected`).
  * Added file re-upload form (`JPG`, `PNG`, `PDF` up to 5MB) for rejected Seekers and Keepers that cleans up old files and re-queues accounts for Admin review.

### Fixed
* Enabled `extension=zip` in XAMPP `php.ini` so Composer can extract archive distributions locally.
* Synchronized rejected document detection between `admin_dashboard.php` (`is_id_verified = 0`, `id_document_url = NULL`) and `settings.php` so rejected users immediately see the re-upload form instead of a stuck pending status.
* Configured Windows XAMPP Apache environment path so PHP `cURL` loads reliably for Cloudflare Turnstile verification.