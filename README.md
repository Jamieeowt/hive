# HIVE — Student Housing & Roommate Matching Platform

**HIVE** is a web-based student housing discovery, listing management, real-time messaging, and roommate-matching platform built for Polytechnic University of the Philippines (PUP) students ("Seekers") and verified property owners ("Keepers").

---

## Core Features

### 1. Role-Based Access & Verification
* **PUP Seekers (`user_code = 1`):** Browse verified listings, filter rooms by property/housing type/rent, inquire directly with Keepers, and match with compatible roommates.
* **Keepers (`user_code = 2`):** Post and manage housing listings, upload/delete room photos, set primary cover images, and respond to Seeker inquiries.
* **Administrators (`user_code = 3`):** Review and verify uploaded PUP Certificates of Registration (COR) and Keeper government IDs before unlocking messaging and listing capabilities.

### 2. Housing Discovery & Listing Management (`hives_hub.php`, `room_details.php`, `my_listings.php`, `post_listing.php`)
* **Multi-Criteria Search:** Filter rooms by property/building, housing type, monthly rent range, and availability status.
* **Cloudflare R2 Media Storage (`r2_storage.php`):** Secure S3-compatible object storage using the AWS SDK for PHP (`aws/aws-sdk-php`) with presigned URLs (`getR2SignedUrl()`), multi-photo uploads (`uploadToR2()`), permanent object deletion (`deleteFromR2()`), and cover photo selection.

### 3. Real-Time Messaging & Offline Email Alerts (`chat.php`, `mailer.php`)
* **Live Conversation Hub:** Two-pane messaging interface organized by listing inquiry thread, featuring 3-second AJAX polling, live `"Sent"` / `"Seen"` read receipts (`is_read`), and unread badge counters.
* **Activity Tracking & Brevo SMTP Alerts:** Tracks user presence via `last_active_at` across core pages. When a recipient is offline for more than 2 minutes, PHPMailer (`phpmailer/phpmailer`) sends a formatted HTML notification via Brevo SMTP (`smtp-relay.brevo.com`) with a 15-minute cooldown (`last_notified_at`) per thread.

### 4. BuzzBot AI Housing Assistant (`chatbot_widget.php`)
* **Context-Aware Guidance:** Embedded floating assistant powered by the **Google Gemini API** (`gemini-3.5-flash-lite`) to help students navigate PUP Sta. Mesa housing options, rental budgeting, and platform workflows.

---

## Tech Stack & Integrations

| Layer | Technologies / Services |
| :--- | :--- |
| **Backend** | PHP 8.x (MySQLi Prepared Statements), Composer |
| **Database** | MySQL / MariaDB (`Asia/Manila` timezone synchronized) |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript (Fetch API / AJAX Polling) |
| **Object Storage** | Cloudflare R2 (`aws/aws-sdk-php`) |
| **Transactional Email** | Brevo SMTP (`phpmailer/phpmailer`) |
| **AI Assistant** | Google Gemini API (`gemini-3.5-flash-lite`) |

---

## Project Structure

```text
hive/
├── admin_dashboard.php          # ID & PUP COR verification panel
├── chat.php                     # Real-time AJAX messaging & thread hub
├── chatbot_widget.php           # BuzzBot AI assistant UI & Gemini endpoint
├── config_secrets.example.php   # Safe environment/API key template
├── db_connect.php               # MySQLi connection & Asia/Manila timezone config
├── hives_hub.php                # Main student housing feed & search filters
├── login.php / register.php     # Authentication & role onboarding
├── mailer.php                   # PHPMailer + Brevo SMTP HTML email sender
├── my_listings.php              # Keeper listing editor & R2 photo manager
├── post_listing.php             # New listing creation form
├── r2_storage.php               # Cloudflare R2 upload, delete & signed URL helpers
├── room_details.php             # Detailed room view & inquiry launcher
├── settings.php                 # Account & profile settings
├── CHANGELOG.md                 # Version release notes
└── composer.json                # PHP dependencies (AWS SDK, PHPMailer)
```

---

## Local Setup & Installation

### 1. Prerequisites
* **XAMPP** (Apache + MySQL/MariaDB + PHP 8.1+)
* **Composer** (PHP dependency manager)

### 2. Clone & Install Dependencies
Place the repository inside your XAMPP `htdocs` directory and install Composer packages (`aws/aws-sdk-php` and `phpmailer/phpmailer`):

```bash
git clone [https://github.com/jedelxx/hive.git](https://github.com/jedelxx/hive.git) C:\xampp\htdocs\hive
cd C:\xampp\htdocs\hive
composer install
```