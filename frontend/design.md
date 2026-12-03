# HIVE – Frontend Design Documentation

## 1. Project Overview

HIVE is a web-based dormitory and roommate-finding platform designed to help students find suitable dormitories and connect with potential roommates near Polytechnic University of the Philippines (PUP) Main Campus.

The platform supports two account types:

- **Seeker** – Students looking for dormitories and potential roommates.
- **Keeper** – Property owners (lessor) or students finding roommates (sharer) who can post and manage dormitory listings.
- **Admin** - Administrators that handles account verifications and dormitory listing reports.

This documentation describes the frontend design system, visual elements, layouts, and user interface components implemented for HIVE.

## 2. Technology Stack

The frontend uses the following technologies:

- **React** – Component-based frontend development.
- **Vite** – Development server and build tool.
- **Tailwind CSS** – Utility-first styling framework.
- **React Router** – Client-side navigation.
- **Lucide React** – Icons and interface illustrations.
- **Cloudflare Turnstile** – Human verification interface.

## 3. Design Concept

HIVE follows a warm, welcoming, and bee-inspired visual identity.

The design uses honey-inspired colors, honeycomb patterns, flying bee illustrations, and architectural elements to create a friendly interface while maintaining readability and usability.

The overall design aims to communicate:

- Trust and security
- Community and connection
- Accessibility and simplicity
- Warmth and approachability

## 4. Color Palette

The following colors establish the visual identity of HIVE.

| Color            | Hex Code  | Usage                                      |
| ---------------- | --------- | ------------------------------------------ |
| Dark Charcoal    | `#1A141A` | Primary text and dark elements             |
| Dark Brown       | `#423738` | Secondary text                             |
| Deep Honey Brown | `#8E5915` | Headings and accent text                   |
| Warm Beige       | `#D3AF85` | Borders and decorative elements            |
| Honey Yellow     | `#F4B315` | Primary highlights and interactive accents |
| Golden Orange    | `#E59312` | Buttons, hover effects, and accents        |
| Cream Background | `#FFF9E8` | Main background                            |
| White Cream      | `#FFFCF5` | Input and card backgrounds                 |

## 5. Typography

HIVE uses three primary font families to establish a consistent visual hierarchy.

| Font              | Usage                                                 |
| ----------------- | ----------------------------------------------------- |
| Barlow            | Page headings, section headings, and prominent titles |
| Manrope           | Body text, form labels, descriptions, and buttons     |
| Cinzel Decorative | HIVE branding and decorative logo text                |

Typography uses different font weights and sizes to distinguish headings, descriptions, labels, and interactive elements.

## 6. Background and Decorative Elements

The interface incorporates several visual assets that reinforce the HIVE identity:

- Honeycomb background pattern
- Honey drip illustration
- Flying bee illustrations
- Beehive illustration
- Cityscape and building illustrations
- PUP pylon illustration

These elements are positioned throughout the authentication interface to create visual interest without interfering with the main content.

Decorative elements use responsive positioning and visibility rules to maintain usability across different screen sizes.

## 7. Layout and Responsive Design

HIVE uses a responsive layout to accommodate desktop computers, laptops, tablets, and mobile devices.

The design considers:

- Flexible content widths
- Responsive spacing and typography
- Adaptive card sizing
- Mobile-friendly form layouts
- Controlled decorative element positioning
- Horizontal overflow prevention

The authentication pages use a centered form layout, while the login page also includes a welcome and introductory section.

## 8. Authentication Interface

### 8.1 Login Page

The login page allows existing users to access their accounts.

Its interface includes:

- Username or email input
- Password input
- Password visibility toggle
- Remember Me checkbox
- Forgot Password option
- Cloudflare Turnstile verification
- Login button
- Link to the registration page
- Terms and Conditions and Data Privacy Policy modal

Form validation provides feedback when required fields are empty or security verification has not been completed.

### 8.2 Signup Page

The signup page allows new users to create an account.

The registration form includes:

- Account type selection
- First name
- Last name
- Username
- Email address
- Contact number
- Sex selection
- Password
- Terms and Data Privacy Policy agreement
- Cloudflare Turnstile verification

Additional verification fields appear depending on the selected account type.

**Seeker Verification:**

- Certificate of Registration (COR) or Student ID upload

**Keeper Verification:**

- Valid ID type selection
- Valid ID document upload

Uploaded documents are restricted to PNG, JPG, JPEG, and PDF formats, with a maximum file size of 5 MB.

The signup interface also includes validation messages and an account creation success modal.

## 9. Reusable Components

The frontend uses reusable React components to maintain consistency and reduce repeated code.

| Component           | Purpose                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------- |
| AuthLayout          | Provides the shared authentication page layout and decorative elements                      |
| AuthInput           | Reusable input field with label, validation feedback, and password visibility functionality |
| HiveButton          | Custom-styled interactive button following the HIVE visual identity                         |
| ForgotPasswordModal | Provides the forgot-password interface                                                      |
| TermsModal          | Displays Terms and Conditions and Data Privacy Policy content                               |
| TurnstileWidget     | Displays Cloudflare Turnstile verification                                                  |
| BeeCursor           | Provides the custom bee-inspired cursor experience                                          |

## 10. Interactive Elements and User Feedback

The frontend includes several interaction and feedback features:

- Password visibility toggle
- Form validation and error messages
- Account type-dependent form fields
- File upload feedback
- Modal dialogs
- Keyboard focus management for modals
- Hover and active button effects
- Button click sound effects
- Animated bee illustrations
- Reduced-motion support
- Loading-state UI preparation for authentication actions

Interactive elements are designed to provide clear visual feedback and improve the overall user experience.

## 11. Accessibility Considerations

The frontend incorporates accessibility practices, including:

- Labels associated with form inputs
- Appropriate form input types
- Accessible names and descriptions
- Validation messages using alert roles
- Keyboard-accessible interactive elements
- Visible keyboard focus indicators
- Modal dialog accessibility attributes
- Reduced-motion support

## 12. Current Frontend Implementation Scope

The current implementation focuses on the frontend interface and user experience.

The authentication pages include their visual layouts, form validation, modal interfaces, and security verification widget.

Actual account authentication, registration processing, password recovery, document verification, and other server-dependent operations require backend integration.

The frontend is structured to allow these functionalities to be connected by the backend development team.

## 13. Design Goals

The HIVE frontend aims to provide:

1. A recognizable and consistent visual identity.
2. A simple and approachable authentication experience.
3. Clear distinction between Seeker and Keeper registration.
4. Responsive layouts across supported screen sizes.
5. Reusable and maintainable interface components.
6. Accessible interactions and understandable validation feedback.
7. A foundation for backend integration.
