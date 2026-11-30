<?php
session_start();
$is_logged_in = isset($_SESSION['user_id']);
$user_code    = (int) ($_SESSION['user_code'] ?? 0);
$terms_ver    = 'v1.0';
$last_updated = 'November 30, 2026';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Hive - Terms &amp; Conditions and Data Privacy Policy</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f9fafb; color: #1f2937; line-height: 1.6; }
        .topbar { max-width: 920px; margin: 0 auto 20px; display: flex; justify-content: space-between; align-items: center; background: #fff; padding: 14px 20px; border-radius: 8px; border: 1px solid #e5e7eb; }
        .topbar nav a { text-decoration: none; color: #374151; margin-left: 16px; font-size: 14px; }
        .container { max-width: 920px; margin: 0 auto; background: #fff; padding: 32px 36px; border-radius: 10px; border: 1px solid #e5e7eb; }
        .doc-header { border-bottom: 2px solid #f3f4f6; padding-bottom: 18px; margin-bottom: 24px; }
        .version-pill { display: inline-block; background: #fef3c7; color: #92400e; font-size: 12px; font-weight: bold; padding: 4px 10px; border-radius: 999px; margin-bottom: 8px; }
        h1 { margin: 4px 0 6px; font-size: 26px; color: #111827; }
        .meta-line { font-size: 13px; color: #6b7280; }
        .toc { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 14px 18px; margin-bottom: 28px; display: flex; gap: 20px; flex-wrap: wrap; font-size: 14px; }
        .toc a { color: #d97706; font-weight: bold; text-decoration: none; }
        .toc a:hover { text-decoration: underline; }
        h2 { color: #111827; font-size: 20px; margin-top: 32px; padding-bottom: 6px; border-bottom: 1px solid #e5e7eb; }
        h3 { color: #1f2937; font-size: 16px; margin-top: 20px; margin-bottom: 6px; }
        p { margin: 8px 0 12px; font-size: 14.5px; color: #374151; }
        ul { margin: 6px 0 14px 20px; padding: 0; font-size: 14.5px; color: #374151; }
        li { margin-bottom: 6px; }
        .callout { background: #fffbeb; border-left: 4px solid #d97706; padding: 12px 16px; border-radius: 6px; margin: 16px 0; font-size: 14px; color: #78350f; }
        .footer-actions { margin-top: 32px; padding-top: 18px; border-top: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; font-size: 13px; color: #6b7280; }
        .btn { display: inline-block; padding: 9px 16px; background: #d97706; color: #fff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px; }
        .btn:hover { background: #b45309; }
    </style>
</head>
<body>

<div class="topbar">
    <div>
        <a href="hives_hub.php" style="text-decoration:none; color:#111827; font-size:18px;"><strong>HIVE</strong></a>
        <span style="font-size:13px; color:#6b7280; margin-left:6px;">Legal &amp; Data Privacy</span>
    </div>
    <nav>
        <a href="hives_hub.php">Hives Hub</a>
        <?php if ($is_logged_in): ?>
            <?php if ($user_code === 1): ?>
                <a href="beestie.php">Find a Beestie!</a>
            <?php elseif ($user_code === 2): ?>
                <a href="my_listings.php">My Listings</a>
            <?php endif; ?>
            <a href="chat.php">Messages</a>
            <a href="settings.php">Settings</a>
        <?php else: ?>
            <a href="login.php">Log In</a>
            <a href="register.php" style="color:#d97706; font-weight:bold;">Register</a>
        <?php endif; ?>
    </nav>
</div>

<div class="container">
    <div class="doc-header">
        <span class="version-pill">Policy Version <?= htmlspecialchars($terms_ver) ?></span>
        <h1>Terms &amp; Conditions and Data Privacy Policy</h1>
        <div class="meta-line">Effective Date: <?= htmlspecialchars($last_updated) ?> • Sta. Mesa, Manila Housing &amp; Roommate Platform</div>
    </div>

    <div class="toc">
        <span>Jump to:</span>
        <a href="#terms">Part I: Terms &amp; Conditions</a>
        <a href="#privacy">Part II: Data Privacy Policy (RA 10173)</a>
        <a href="#verification">Verification &amp; Document Retention</a>
        <a href="#rights">Your Data Privacy Rights</a>
    </div>

    <!-- PART I: TERMS & CONDITIONS -->
    <h2 id="terms">Part I: Terms &amp; Conditions</h2>

    <h3>1. Acceptance of Terms</h3>
    <p>
        By creating an account, uploading verification documents, or using <strong>HIVE</strong> ("the Platform"), you agree to be bound by these Terms &amp; Conditions and our Data Privacy Policy. If you do not agree to these terms, you must not register or submit personal documents on the Platform.
    </p>

    <h3>2. Platform Scope &amp; Role Disclaimer</h3>
    <p>
        HIVE is a student-oriented housing discovery and roommate matching platform serving the Polytechnic University of the Philippines (PUP) Sta. Mesa community.
    </p>
    <ul>
        <li><strong>Intermediary Only:</strong> HIVE connects student <em>Seekers</em> with verified property <em>Keepers</em> (lessors and sharers) and potential roommates (<em>Beesties</em>). HIVE does not own, manage, inspect, or lease any listed condominium units, apartments, or bedspaces.</li>
        <li><strong>Off-Platform Agreements:</strong> All ocular visits, lease contracts, security deposits, advance payments, and utility arrangements are negotiated directly between Seekers and Keepers. Users are responsible for verifying property conditions and written lease terms before transferring funds.</li>
    </ul>

    <h3>3. User Roles &amp; Account Verification</h3>
    <ul>
        <li><strong>Seekers (PUP Students):</strong> Must provide accurate personal details and upload a valid <strong>PUP Certificate of Registration (COR)</strong> or student ID to unlock messaging, room reviews, and Beestie Finder features.</li>
        <li><strong>Keepers (Lessors / Sharers):</strong> Must upload a valid government-issued or institutional ID for administrator review before publishing room listings.</li>
        <li><strong>One Account Policy:</strong> Users must maintain accurate account information and may not impersonate another student, landlord, or administrator.</li>
    </ul>

    <h3>4. Listing Standards &amp; Standardized Locations</h3>
    <p>
        To prevent misleading advertisements and duplicate entries around Sta. Mesa, Keepers must select from HIVE's approved residential buildings and streets and provide truthful pricing, monthly rent, association dues, utility inclusions, tenant limits, and authentic room photographs.
    </p>

    <h3>5. Prohibited Conduct</h3>
    <p>Users strictly agree <strong>not</strong> to:</p>
    <ul>
        <li>Submit forged, altered, or stolen PUP CORs, government IDs, or proof-of-stay receipts.</li>
        <li>Post fraudulent, bait-and-switch, or discriminatory room listings.</li>
        <li>Harass, spam, defraud, or solicit off-platform advance fees from Seekers or Keepers via HIVE Messages or Beestie Finder.</li>
        <li>Publish another person's private phone number, home unit number, or sensitive personal data in public bios or room descriptions.</li>
        <li>Attempt to bypass security controls, scrape user records, or misuse the BuzzBot AI assistant.</li>
    </ul>

    <h3>6. Reviews, Reporting &amp; Moderation</h3>
    <ul>
        <li><strong>Verified Tenant Reviews:</strong> Room reviews require proof-of-stay documentation and remain pending until verified by a HIVE Administrator.</li>
        <li><strong>Enforcement:</strong> HIVE reserves the right to reject verification documents, take down non-compliant listings, remove abusive messages, or suspend accounts that violate these Terms.</li>
    </ul>

    <!-- PART II: DATA PRIVACY POLICY -->
    <h2 id="privacy">Part II: Data Privacy Policy (Republic Act No. 10173)</h2>

    <div class="callout">
        <strong>Philippine Data Privacy Act Compliance:</strong> HIVE processes personal and sensitive personal information in accordance with <strong>Republic Act No. 10173 (Data Privacy Act of 2012)</strong>, its Implementing Rules and Regulations, and National Privacy Commission (NPC) guidelines.
    </div>

    <h3>7. Personal Information We Collect</h3>
    <p>Depending on your role and platform activity, HIVE collects the following categories of data:</p>
    <ul>
        <li><strong>Account &amp; Identity Data:</strong> Full name, username, email address, contact number, sex, and encrypted password hash.</li>
        <li><strong>Sensitive Verification Documents:</strong> Uploaded PUP Certificate of Registration (COR) or valid IDs (for account verification), and lease/billing receipts (for verified tenant reviews).</li>
        <li><strong>Housing &amp; Roommate Preferences:</strong> Room listings, photos, monthly budget ranges, preferred roommate sex, preset avatar selection, and voluntary "About Me" bios in Beestie Finder.</li>
        <li><strong>Communications &amp; Activity Logs:</strong> Direct messages in HIVE Chat, listing reports, last-active timestamps (used to trigger offline email notifications), and session queries sent to BuzzBot AI.</li>
    </ul>

    <h3>8. Purpose &amp; Legal Basis for Processing</h3>
    <p>We collect and process your information based on your explicit consent upon registration and our legitimate interest in maintaining a safe student housing community, strictly for the following purposes:</p>
    <ul>
        <li>Verifying that Seekers are legitimate PUP students and Keepers are authentic property lessors/sharers.</li>
        <li>Enabling filtered room searches, roommate matching, and in-app messaging without exposing Seekers' private email addresses or phone numbers in public Beestie cards.</li>
        <li>Sending transactional email notifications (such as offline message alerts via Brevo SMTP).</li>
        <li>Investigating user reports, preventing fraud, and moderating listings and reviews.</li>
    </ul>

    <h3 id="verification">9. Document Security, Storage &amp; Retention</h3>
    <ul>
        <li><strong>Private Cloud Storage:</strong> Sensitive verification documents (CORs, valid IDs, and review proofs) and listing photos are stored in private, non-public object storage (<strong>Cloudflare R2</strong>) and accessed exclusively via time-limited signed URLs restricted to authorized HIVE Administrators.</li>
        <li><strong>Third-Party Processors:</strong> HIVE uses Cloudflare R2 for encrypted file storage, Brevo SMTP for transactional email delivery, and Google Gemini API for BuzzBot room recommendations (only active public listing metadata and your chat prompt are sent to BuzzBot—never your ID/COR documents or password).</li>
        <li><strong>Data Retention:</strong> Verification documents are retained only while your account remains active or as required to resolve disputes and moderation audits. Upon account deletion request, your personal profile and stored verification files are permanently purged from our database and cloud storage.</li>
    </ul>

    <h3 id="rights">10. Your Rights as a Data Subject</h3>
    <p>Under the Philippine Data Privacy Act of 2012, you have the right to:</p>
    <ul>
        <li><strong>Be Informed &amp; Access:</strong> View the personal profile data, roommate profile, and listings associated with your account in <em>Settings</em>.</li>
        <li><strong>Rectification:</strong> Update inaccurate profile details, contact information, or roommate preferences at any time.</li>
        <li><strong>Erasure or Blocking:</strong> Deactivate your Beestie profile, archive your listings, or request full deletion of your account and uploaded verification documents.</li>
        <li><strong>Withdraw Consent:</strong> Withdraw consent to data processing by discontinuing use of the Platform and requesting account closure.</li>
    </ul>

    <h3>11. Policy Updates &amp; Contact</h3>
    <p>
        HIVE may update these Terms &amp; Conditions and Data Privacy Policy as platform features evolve. Material updates will carry a new version number and effective date. For data privacy inquiries, document deletion requests, or moderation concerns, please contact the HIVE System Administration team through the Platform's support channels.
    </p>

    <div class="footer-actions">
        <span>HIVE Platform • Policy <?= htmlspecialchars($terms_ver) ?> (<?= htmlspecialchars($last_updated) ?>)</span>
        <?php if (!$is_logged_in): ?>
            <a href="register.php" class="btn">Back to Registration</a>
        <?php else: ?>
            <a href="hives_hub.php" class="btn">Return to Hives Hub</a>
        <?php endif; ?>
    </div>
</div>

</body>
</html>