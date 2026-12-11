# 💍 Marriage-System-BD

### A Digital Marriage Service, Record & Information Platform for Bangladesh     
    
Marriage-System-BD is a proposed multi-religion digital platform designed to organize marriage-related services, records, verification, documents, certificates, legal information, and related services in Bangladesh.
     
The platform is designed around three primary user experiences:
     
* **Marriage Authority Panel** — for authorized Kazi/Nikah Registrars, Hindu marriage-related authorities, Christian marriage officiants/authorized authorities, and other applicable authorities.
* **Married Person Panel** — for husbands and wives to access their marriage records, certificates, documents, payments, and account services.
* **Public User Panel** — for anyone looking for marriage laws, government notices, marriage verification, authority information, community centers, and wedding-related services.

The project is being developed **frontend-first**, using realistic mock data and workflows before backend and external-service integration.

------

## 📌 Project Status

> **Current Stage: Frontend Planning & Development**

The current focus is building the complete user interface and user experience before implementing the backend.

### Development approach

```text
UI/UX Design
      ↓
Frontend Development
      ↓
Mock Data & Workflows
      ↓
Backend Development
      ↓
Database
      ↓
Verification & Payment Integration
      ↓
Authorized Government Integration
```

---

# 🎯 Project Goals

Marriage-System-BD aims to provide a structured digital environment for:

* Marriage application management
* Bride and groom registration
* Identity and document verification
* Marriage prerequisite management
* Marriage record management
* Digital document storage
* Certificate management
* Marriage verification
* Citizen accounts
* Online payment services
* Government marriage-law information
* Government notices
* Marriage authority discovery
* Community center information
* Wedding-related business services
* Advertisement moderation

The long-term goal is to create a secure and scalable platform that can support different marriage systems while respecting their individual legal and religious requirements.

---

# 🏛️ Supported Marriage Systems

The platform is planned to support:

| Marriage System     | Primary Authority / Process                                             |
| ------------------- | ----------------------------------------------------------------------- |
| ☪️ Muslim           | Kazi / Nikah Registrar                                                  |
| 🕉️ Hindu           | Applicable Hindu marriage authority / registrar and religious officiant |
| ✝️ Christian        | Authorized Christian marriage officiant / registrar                     |
| ☸️ Buddhist         | Applicable religious/customary authority and legal registration route   |
| ⚖️ Special Marriage | Applicable Marriage Registrar                                           |

> The platform does not assume that different religions follow the same marriage procedure. Each marriage system will have its own workflow, requirements, documents, and authority structure.

---

# 👥 User Architecture

Marriage-System-BD has three primary user-facing panels.

```text
                    MARRIAGE-SYSTEM-BD
                           │
          ┌────────────────┼────────────────┐
          │                │                │
          ▼                ▼                ▼
      AUTHORITY         MARRIED           PUBLIC
       PANEL             PERSON            PANEL
          │                │                │
          │                │                │
       Kazi /          Husband /        Normal User
       Registrar          Wife
       Officiant
```

There will also be a separate internal **Administration Panel** for system management.

---

# 1️⃣ Marriage Authority Panel

The authority panel is designed for authorized marriage authorities.

Depending on the applicable marriage system, this may include:

* Kazi / Nikah Registrar
* Hindu marriage-related authorized authority
* Purohit / religious officiant where appropriate
* Christian Minister / Priest / authorized officiant
* Other legally applicable authorities

## Main Features

### Authority Account

* Authority registration
* Identity information
* Office information
* License/authorization information
* Supporting documents
* Authority verification
* Approval status
* Office profile

### Bride & Groom Registration

An authorized authority can create a marriage application for the bride and groom.

```text
New Marriage
     ↓
Bride Information
     ↓
Groom Information
     ↓
Identity Verification
     ↓
Prerequisites
     ↓
Documents
     ↓
Witnesses
     ↓
Marriage Details
     ↓
Review
     ↓
Marriage Record
```

### Verification

The system is designed to support verification of documents such as:

* NID
* Birth Registration Certificate
* Passport
* Previous marriage documents
* Divorce documents
* Death certificates where applicable
* Guardian/consent documents where applicable
* Authority license
* Other supporting documents

Initially, these will be represented through mock verification.

---

# 2️⃣ Married Person Panel

After the marriage workflow is completed, the bride and groom will have their own accounts.

The system will provide each person with an individual account.

## Account Activation

```text
Authority creates marriage application
             ↓
Bride/Groom receives activation
             ↓
Mobile / OTP verification
             ↓
Username creation
             ↓
Password creation
             ↓
Account activated
```

The authority should not know or control the citizen's permanent password.

## Married Person Features

* Personal dashboard
* Marriage details
* Marriage record
* Marriage documents
* Marriage certificate
* Certificate verification
* Document collection
* Payment history
* Application fees
* Service fees
* Profile management
* Password management
* Notifications
* Security settings

---

# 3️⃣ Public / Normal User Panel

The public portal is available before a person becomes a registered married user.

## Public Features

### 🏠 Dashboard

* Marriage information
* Quick services
* Government notices
* Marriage-law information
* Marriage verification
* Authority finder
* Community centers
* Wedding services

### ⚖️ Marriage Laws

Information about applicable marriage laws and procedures for:

* Muslim
* Hindu
* Christian
* Buddhist
* Special Marriage
* General marriage-related laws

### 📢 Government Notices

Users can view:

* Marriage registration notices
* Legal notices
* Government circulars
* Registration updates
* Fee-related notices
* Other relevant public information

### 🔎 Marriage Verification

Users can verify a marriage using:

* Certificate number
* Marriage ID
* QR code

The public verification system should reveal only the minimum information necessary to establish the validity of a record.

---

# 🏢 Marriage Authority Finder

Users will be able to find relevant marriage authorities.

Example:

```text
Marriage System
      ↓
Division
      ↓
District
      ↓
Upazila
      ↓
Union / Municipality
```

Authority profiles may contain:

* Authority name
* Authority type
* Verification status
* Office address
* Service area
* Contact information
* Office hours

Only verified authorities should receive a verified status badge.

---

# 💒 Community Center Directory

Marriage-System-BD will provide a directory for government and non-government community centers.

Information may include:

* Center name
* Address
* Location
* Capacity
* Parking
* AC
* Catering
* Decoration
* Stage
* Rental price
* Booking fee
* Security deposit
* Payment methods
* Contact information

Future versions may support online booking.

---

# 💍 Wedding Services Marketplace

The platform may eventually include wedding-related businesses and services.

Possible categories:

* 📸 Photography
* 🍽️ Catering
* 🎊 Decoration
* 🏢 Event Management
* 👰 Bridal Services
* 🤵 Groom Services
* 💌 Invitation Cards
* 👗 Clothing
* 🚗 Transportation
* 🏛️ Community Centers
* Other wedding-related services

---

# 🛡️ Advertisement Moderation

Businesses will not be able to publish advertisements directly without moderation.

```text
Business
   ↓
Advertisement Submitted
   ↓
Admin Review
   ↓
Approved / Rejected
   ↓
Published
```

Possible advertisement states:

```text
DRAFT
PENDING_REVIEW
APPROVED
REJECTED
SUSPENDED
EXPIRED
```

---

# 👨‍💼 Administration Panel

The internal administration system will manage the platform.

## Main Areas

```text
Dashboard
Users
Authorities
Marriage Records
Documents
Certificates
Payments
Government Notices
Marriage Laws
Advertisements
Businesses
Community Centers
Reports
Audit Logs
Settings
```

## Authority Management

Administrators can manage:

* Authority applications
* Verification
* Approval
* Rejection
* Suspension
* License status
* Authority profiles

## Content Management

Administrators can manage:

* Government notices
* Marriage-law information
* Public information
* FAQs
* Business listings
* Community centers
* Advertisements

---

# 🔐 Security & Privacy

Marriage records contain highly sensitive personal information.

The production system is therefore designed around:

* Role-based access control
* Authentication
* Multi-factor authentication for privileged accounts
* Password hashing
* Secure sessions
* Encryption
* Document access control
* Audit logging
* Rate limiting
* Secure file storage
* Data minimization
* Privacy protection

Sensitive information such as NID numbers should not be unnecessarily exposed to ordinary users.

Public marriage verification should reveal only the minimum required information.

---

# 🧾 Digital Documents & Certificates

The platform is designed to support digital marriage-related documents.

Each certificate may contain:

```text
Certificate Number
Marriage ID
Marriage System
Marriage Date
Issuing Authority
Issue Date
Verification Code
QR Code
```

The QR code should lead to a secure verification page rather than exposing the complete private marriage record.

---

# 💳 Payment System

The platform is designed to support online payments for applicable services.

Possible categories:

```text
Application Fee
Registration Fee
Certificate Fee
Certified Copy Fee
Correction Fee
Platform / Service Fee
```

Payment states:

```text
PENDING
PROCESSING
PAID
FAILED
CANCELLED
REFUNDED
```

Government fees, authority fees, and platform/service fees should be clearly separated.

The initial frontend will use simulated payments.

---

# 🔄 Marriage Application Lifecycle

A typical application will follow a workflow similar to:

```text
DRAFT
  ↓
APPLICATION CREATED
  ↓
DOCUMENTS PENDING
  ↓
VERIFICATION
  ↓
ELIGIBILITY / REQUIREMENTS CONFIRMED
  ↓
MARRIAGE SCHEDULED
  ↓
MARRIAGE PERFORMED
  ↓
REGISTRATION
  ↓
CERTIFICATE ISSUED
  ↓
COMPLETED
```

Possible exception states:

```text
CORRECTION REQUIRED
REJECTED
CANCELLED
SUSPENDED
```

The exact workflow will vary according to the applicable legal and marriage system.

---

# 🧩 Religion-Aware Architecture

Marriage-System-BD will not use one identical marriage form for every religion.

Instead:

```text
Marriage System
       ↓
Legal / Religious Framework
       ↓
Authority Type
       ↓
Prerequisites
       ↓
Required Documents
       ↓
Marriage Procedure
       ↓
Registration
       ↓
Certificate
```

For example:

```text
Muslim
  ↓
Nikah
  ↓
Nikah Registrar
  ↓
Muslim-specific requirements
  ↓
Nikah documentation
```

while:

```text
Christian
  ↓
Christian Marriage
  ↓
Authorized officiant / registrar
  ↓
Applicable procedure
  ↓
Registration
```

and:

```text
Buddhist
  ↓
Applicable customary/religious process
  ↓
Applicable authority
  ↓
Applicable legal registration route
```

This architecture prevents the system from incorrectly treating one religious marriage model as universal.

---

# 💻 Frontend-First Development

The first version of Marriage-System-BD will be developed entirely around the frontend experience.

## Initial Development

```text
UI
CSS
Components
Pages
Forms
Navigation
Mock Authentication
Mock Verification
Mock Payments
Mock Marriage Records
Mock Certificates
Mock Notices
```

## Later Development

```text
Backend
Database
Authentication API
Document Storage
Payment Gateway
SMS
Email
Identity Verification
Government Integration
```

---

# 🛠️ Planned Technology

The preferred frontend stack is:

```text
React
TypeScript
Vite
Tailwind CSS
React Router
```

Potential supporting technologies:

```text
Lucide Icons
Chart Library
QR Code Library
PDF Viewer
Form Validation Library
```

The final technology stack may change during development.

---


# 🤝 Contribution

During the development stage, the project structure, requirements, UI/UX, legal workflow documentation, and frontend architecture will be developed iteratively.

Contributions, suggestions, bug reports, and architectural discussions can be added through the project's GitHub repository.

---

# 📄 License

License information will be added when the project's distribution and ownership model is finalized.

---

# 👨‍💻 Project Development

**Project:** Marriage-System-BD
**Version:** 0.1 — Planning / Frontend Development
**Target:** Bangladesh
**Focus:** Digital Marriage Services, Records, Verification & Information

---

## ⭐ Project Principle

> **Different marriage systems require different workflows. One platform should organize them without treating them as identical.**

Marriage-System-BD is designed to connect **authorized marriage authorities, married citizens, and the public** through a secure, structured, and scalable digital platform.




# Marriage-System-BD — Backend Setup

This delivers the Cloudflare D1 + Pages Functions backend from the architecture doc, plus the
frontend restructured into the folder layout you asked for (no more `frontend/` wrapper —
`index.html`, `functions/`, `assets/`, etc. now sit at the project root, which is required for
Cloudflare Pages to detect `/functions`).
  
## What's in this drop

```
webdoc/
├── schema.sql                 ← D1 schema — run this once
├── functions/api/**           ← all backend endpoints (Cloudflare Pages Functions)
├── assets/js/api.js           ← shared fetch() wrapper used by every page
├── assets/{theme.css,app.js,govt-logo.png,og-image.jpg}   ← copied over unchanged, new location
├── index.html, login.html, register.html   ← updated to call the real API
├── assets/vendor/             ← html2canvas + jsPDF (browser PDF rendering of the exact forms)
├── assets/js/pdf-export.js    ← shared rasterize-to-PDF helper used by the form pages
├── public/{verification,authorities,kazi,notices}.html   ← kazi.html = public authority profile
├── married/{dashboard,records,certificates,profile}.html
├── authority/{dashboard,applications,register-marriage,records,profile,nikah-nama,certificate}.html
├── authority/nikah-nama.html      ← Form 1601 (exact design) with Save Draft / Generate PDF
├── authority/certificate.html     ← Marriage Certificate (exact design) with Save PDF & Submit
└── admin/{dashboard,users,authorities,marriages,applications,documents,requests,notices,audit-logs}.html
```

Not included (unchanged, keep your existing copies): `forms/`, `og-image.jpg`'s alt sizes, etc.
If you were deploying from `frontend/` as the Pages root before, switch your Pages project's
**root directory** setting to this new top level instead (or move these files into your repo root).

## 1. Create the D1 database

```bash
wrangler d1 create msb-db
```

> The database is already created and wired up in `wrangler.toml` — the step above is only
> needed if you're setting up a fresh project. The binding **must be named `DB`** — every API
> function reads `env.DB` (a wrong binding name is the #1 cause of "500 / DB not found" errors
> on every endpoint).
>
> ⚠️ Keep this file as simple `KEY=value` lines. A JSON blob in `.env` is injected as dev env
> vars by `wrangler pages dev` (it does not configure bindings there) — that trap is exactly
> what produced the original "DB not found" setup error.

```toml
name = "marriage-system-bd"
compatibility_date = "2025-01-01"
pages_build_output_dir = "."

[[d1_databases]]
binding = "DB"
database_name = "msb-db"
database_id = "348f19f8-df64-4bed-950b-4271fce4adde"
```

## 2. Apply the schema

```bash
wrangler d1 execute msb-db --remote --file=./schema.sql
```

(Drop `--remote` to also/instead apply it to your local dev DB.)

## 3. Create your first admin account

`/api/auth/register` only allows self-service `PUBLIC` and `AUTHORITY` roles — administration
accounts are provisioned directly, and married-person accounts only activate through the OTP flow
against an existing marriage application (see below). Easiest path to your first admin:

```bash
# 1. Register a throwaway PUBLIC account with the email/password you want to use as admin:
curl -X POST https://marriage-system-bd.pages.dev/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"a-strong-password","role":"PUBLIC","fullName":"Admin"}'

# 2. Promote that row:
wrangler d1 execute msb-db --remote --command \
  "UPDATE users SET role = 'SUPER_ADMIN', status = 'ACTIVE' WHERE email = 'you@example.com';"
```
Then log in at `/login.html` with the **Administration** tab (SUPER_ADMIN signs in there too).

## 3a. Administrative worker roles (RBAC, 2026-09-24)

The administration platform has one top-level role — **SUPER_ADMIN** — plus four specialized
worker roles. The first classic administrator claims SUPER_ADMIN with the one-time
**“Claim now”** banner in the admin dashboard (`POST /api/admin/workers/bootstrap`, available
only while no SUPER_ADMIN exists). After that, the **Workers & Roles** page
(`admin/workers.html`, SUPER_ADMIN only) creates worker accounts and assigns their role:

| Role code | Role | Scope |
|---|---|---|
| `REVIEW_OFFICER` | Document Review Officer | reviews submitted documents, notes, rejects/cancels |
| `VERIFICATION_OFFICER` | Document Verification Officer | verifies documents + Kazi licenses |
| `PAYMENT_APPROVAL_OFFICER` | Payment Approval Officer | reviews/approves/rejects payment requests (`admin/payments.html`) |
| `RECORDS_OFFICER` | Marriage Records Officer | Nikah Nama & certificate requests, marriage-record corrections |

- Workers sign in through the same **Administration** tab; their sidebar shows only their own
  modules and the backend rejects every out-of-scope API call (403 + `admin_audit_logs` entry).
- Worker roles are stored in the `admin_workers` table (`users.role` stays `ADMIN`);
  `getSessionUser` resolves the effective role. Existing DBs: apply
  `migrations/2026-09-24-rbac.sql` (creates `admin_workers`, `payment_requests`,
  `admin_audit_logs`, note/remarks columns) — remote first, then local.
- **Marriage full-record view**: clicking a row in **Marriage Records** (admin) or the authority
  office's registered-marriages list opens the complete record — bride & groom, kazi office,
  every supporting document, Nikah Nama state, certificate, payments and copy requests.
  RECORDS_OFFICER/ADMIN can correct registry fields there (remarks required, fully audited).

## 3b. Content features (2026-09-14)

- **Notices** support edit/delete plus **PDF & photo attachments** (`admin/notices.html`).
  Attachments are public (`R2 folder notices/`), shown on the notice board.
- **Wedding Marketplace** — admin posts advertisements (`admin/marketplace.html`):
  community centers, wedding businesses, photography, catering & decoration, bridal &
  groom services — cover image, **photo gallery**, area/district, markdown description.
  Public ad wall with category tiles + area/keyword search: `public/marketplace.html`;
  teasers on `index.html#marketplace` and `public/dashboard.html`.
- **Ad detail pages** — every advertisement opens on its own page (`public/ad.html?id=…`)
  with a photo gallery + lightbox, an approximate **Google Maps** location embed and a
  public **“Send an enquiry”** contact form. Enquiries are stored in
  `marketplace_inquiries` and reviewed per ad via the **Leads** button in the admin
  marketplace dashboard.
- **Find in your area (Google Maps)** — the public marketplace search also returns live
  community centers / venues / vendors from the Google Places API for the area typed.
  Both requests are proxied by Pages Functions (`/api/marketplace/nearby` and
  `/api/marketplace/nearby/photo`), so the API key stays server-side. Configure the
  secret `GOOGLE_MAPS_API_KEY` in the Pages project (Places API enabled); results are
  cached ~10 min and throttled per IP. Without a key the ad wall still works — only
  the live tab is skipped.
- **Kazi trust profile** — banner, multi-file gallery (visiting cards / photos / public
  documents, `authority_files`), about, office hours, public email, website + Facebook
  links, and **blog posts with photos** (`authority_blogs`). Rendered on
  `public/kazi.html` with a live "marriages registered here" counter. The R2 folder
  stays `kazis/kazi-<Name>-<District>/` and migrates when the name/district changes.
- **Permanent user deletion** — admin suspends, then deletes (`admin/users.html`).
  The server refuses while the user is referenced by marriage records; otherwise it
  cascades sessions, person/authority rows, gallery files, blogs + their R2 objects.
- **Unified header/footer** on all public pages: `assets/js/public-chrome.js` with
  `<div data-msbd-header data-active="…"></div>` and `<div data-msbd-footer></div>`.
- **Markdown** (headings, bold, lists, quotes, code, links, `![images](https://…)`)
  supported in notices, blogs, marketplace descriptions and kazi about-text.

## 3c. Registry integrity features (2026-09-23)

- **Human ID syntax** — every new registered marriage gets
  `MSBD-<DISTRICT>-<YEAR>-<serial>` (e.g. `MSBD-DHA-2026-000042`) and its certificate
  `MCERT-<DISTRICT>-<YEAR>-<serial>`. The district is the registering office's
  (3-letter code), YEAR the registration year, serial continues per year.
- **Marital-status check** — anyone can enter an NID / birth-certificate number
  (`public/verification.html` card, or the home page) and see whether a registered
  marriage exists for that person: a safeguard against a second, undisclosed
  marriage. Endpoint `GET /api/marital-status/:idNumber` is public, privacy-preserving
  (first name + status only, no address/phone/photo) and audited.
- **Multi-document upload** — the new-marriage form (`authority/register-marriage.html`)
  accepts **one or more supporting documents** (NID scans, birth certificates, …).
  Each file becomes its own `marriage_documents` row in the marriage's R2 folder.
- **Nikah Nama print copy archived automatically** — when the kazi presses
  *Generate PDF & Submit* the browser-rendered Form 1601 (identical to the print
  copy) is stored twice: as the record's official PDF **and** as a
  `Nikah Nama (Print Copy)` marriage document. The married person receives it via
  an approved copy request; rendering is now scale 3 (≈216 dpi) for crisp print
  quality. Admins can also open a marriage's certificate/nikah-nama pages directly
  from **Marriage Records**.
- **Certificate download after approval** — the full chain is
  request → admin approval → (office/admin saves the exact-design PDF via the
  certificate page) → download unlocked. When approved but the PDF is not yet
  saved, the certificates page now explains exactly that instead of hiding the
  button. Admin `POST /api/certificates/:id/pdf` is the integrity gate.
- **Married dashboard** — a **Marriage binding** card confirms the signed-in person
  is the HUSBAND (Groom) / WIFE (Bride) bound to that marriage ID, and the kazi card
  shows the kazi's **own name** (office name on a separate line, no duplication),
  office address, phone, a **View profile** button (to `public/kazi.html`) and the
  kazi's uploaded PP photo.
- **Admin password change** — administrators rotate their own password from the
  admin dashboard (current + new password, `POST /api/auth/change-password`).
- **Home page = public portal** — `index.html#notices` shows live notices, an inline
  marriage verifier **and the marital-status check**; `index.html#authorities` is a
  live authority-directory search with profile links.
- **Deeper cascade delete** — deleting a suspended user now also purges every R2
  object they own: uploaded marriage documents and blog attachments in addition to
  profile photos.

## 4. Deploy

Use the staging deploy script — it copies ONLY the static site files into `.pages-dist`
and deploys that directory, so config/doc files (`wrangler.toml`, `schema.sql`, `.env`,
`README.md`) are never publicly downloadable from the site. Do NOT run
`wrangler pages deploy .` from the project root — that uploads everything, including
config files.

```bash
./deploy.sh            # deploys to the production branch (main)
./deploy.sh preview    # deploys to a branch alias
```

After the first deploy of each new version, the `*.pages.dev` alias may serve cached
copies of previously-uploaded files for a short while (edge cache TTL). Requests with a
unique query string hit the fresh deployment directly.

Live URL: https://marriage-system-bd.pages.dev

## 5. Married-person activation (OTP) — works today, no gateway required yet

The full flow is real and end-to-end functional right now:

```
POST /api/auth/otp/request   { applicationId, phone }   → generates & "sends" a 6-digit code
POST /api/auth/otp/verify    { applicationId, phone, code } → returns an activationToken
POST /api/auth/activate      { applicationId, phone, activationToken, fullName, password }
                              → creates the login, links it to the existing person record
                              from the marriage application, starts a session
```

It only succeeds against a phone number that matches the bride or groom on a real
`marriage_applications` row (created by an authority via **Register Marriage**), which is what
stops a stranger from activating someone else's marriage record.

**No SMS gateway is wired in yet, and you don't need one to test this.** `functions/api/_lib/sms.js`
has a dev-mode fallback: with no provider configured, it logs the code instead of sending it, and
`/api/auth/otp/request` echoes that code back in its JSON response (`devCode`). The registration
page (`register.html`) already displays that code on-screen when it sees `devMode: true` in the
response — so you can walk through the entire married-person signup without any SMS integration.

**When you're ready to go live**, pick a gateway and set a few environment variables (Settings →
Functions → Environment variables, or `wrangler.toml [vars]`) — no code changes needed elsewhere:

| Gateway pattern | `SMS_PROVIDER` | Other vars needed |
|---|---|---|
| Twilio | `twilio` | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER` |
| Simple GET-based gateway (common for BulkSMSBD-style BD providers) | `generic_get` | `SMS_GET_URL_TEMPLATE` (with `{phone}`, `{message}`, `{apiKey}`, `{sender}` placeholders), `SMS_API_KEY`, `SMS_SENDER_ID` |
| JSON REST POST gateway | `generic_post` | `SMS_POST_URL`, `SMS_API_KEY`, `SMS_SENDER_ID` |

If your chosen provider doesn't match any of those three shapes exactly, open
`functions/api/_lib/sms.js` and add a fourth `sendVia...()` adapter — every caller already goes
through the single `sendSms(env, phone, message)` entry point, so nothing else needs to change.

## 6. Document PDFs — how they are produced

Both legal documents are generated **in the browser from their exact approved designs**
(vendored `html2canvas` + `jsPDF` rasterize the same markup you see on screen), then stored:

- **Nikah Nama (Form 1601)** — the kazi completes `authority/nikah-nama.html` and presses
  *Generate PDF & Submit*; the 2-page Legal-size PDF is stored in R2 via
  `POST /api/nikah-nama/:applicationId/pdf`.
- **Marriage Certificate** — the office/admin opens `authority/certificate.html?id=…`
  (auto-filled from the marriage record) and presses *Save PDF & Submit*; stored via
  `POST /api/certificates/:id/pdf`.

Downloads (`GET …/pdf`) are gated: admins and the registering office always; the couple only
after an **approved copy request** (Administration → *Pending Certificate & Document Approvals*).

## R2 folder layout

```
marriages/MSBD-DHA-2026-000001/<uuid>.<ext}   — per-marriage: photos, documents, both PDFs
kazis/kazi-<KaziName>-<District>/<uuid>.<ext} — license, kazi photo, visiting card
persons/<uuid>.<ext}                      — married-person profile photos
admins/<uuid>.<ext}                       — administrator profile photos
```

When the kazi edits their name/district in the office profile, the kazi folder's objects are
migrated server-side automatically (no manual cleanup needed). When an application is approved,
every object is migrated into the marriage's own folder.

## Notes on what's real vs. still a placeholder

- **Real**: registration (authority/public, with license file upload to R2), login/logout/sessions
  (PBKDF2-hashed passwords, HttpOnly cookies), authority approval workflow, application → approval
  → marriage record → certificate + QR token generation, **certificate PDF download**
  (`/api/certificates/:id/pdf`), public verification lookup, notices **with markdown-rendered
  bodies**, users/audit-log admin views, and the full married-person OTP activation flow (dev-mode
  code delivery until you plug in a real SMS gateway — see above).
- **Kazi office self-service**: an authority can edit its own office details (name, type, district,
  upazila, address, phone) from **Office Profile → Edit Office Details** (`PATCH /api/authorities/me`).
  Verification status and the license file remain admin-managed.
- **Nikah Nama (Form 1601) workflow**: right after a marriage application is created, the kazi is
  taken to `authority/nikah-nama.html` — the page **mirrors the design in
  `forms/nikah-nama-form-eng.html`** (same two-page layout, print CSS and "//" empty-field
  behavior) — with office address, groom (item 2), bride (item 4), marriage/registration dates,
  the solemnizer, the witness list and the dower **auto-filled from the New Marriage form**. The
  kazi completes the remaining items, saves the draft and clicks **Generate PDF & Submit** — a
  Legal-size (8.5×14in) Form 1601 PDF is rendered server-side (`functions/api/_lib/nikah-pdf.js`),
  stored in R2, and linked in the `nikah_namas` table. **A marriage cannot be approved until its
  Nikah Nama PDF is generated.** Admins can reset a generated form to draft
  (`DELETE /api/nikah-nama/:id`) unless an approved copy request exists.
- **Registration details & certificate design**: when the administrator approves an application
  they enter the certificate registration block (**Registration No., Vol. No., Page No., Serial
  No., Year**), stored on the `marriages` row. The marriage certificate PDF
  (`/api/certificates/:id/pdf`) renders the exact design of `forms/marriage_certificate.html`
  (A4 landscape, double-line frame, dotted fill-in lines): groom/bride names, fathers, mothers,
  addresses, dates of birth, marriage date, the registration block and the registrar signature.
- **New Marriage form captures everything**: names, dates of birth, **father's & mother's names,
  phone, email, address, NID and/or birth-certificate numbers, pp-size photos**, the dower
  (mahar) amounts and the marriage witnesses (name + relationship) — all of it feeds the Nikah
  Nama and the certificate automatically.
- **Kazi photo**: an authority uploads a pp-size photo from **Office Profile** (purpose
  `kazi-photo`). It is shown in the public **Find Authority** directory and is the only file type
  served without authentication.
- **Married-person self-service**: **Profile & Security** allows editing name/email/address,
  changing the pp-size photo (shown in the dashboard sidebar) and **changing the password**
  (`POST /api/auth/change-password`, current password verified first).
- **Copy requests**: a married person requests downloadable copies of their **certificate** and
  **nikah-nama** from Certificates & Documents (`POST /api/document-requests`). The two documents
  are **separate PDFs approved separately**: an **administrator** reviews the queue on
  **Administration → Copy Requests** (`PATCH /api/document-requests/:id`). Only **APPROVED**
  requests unlock the corresponding PDF download for the couple (`/api/certificates/:id/pdf` and
  `/api/nikah-nama/:id/pdf`); the registering kazi and admins download directly.
- **File storage (R2, folder-organized)**: private bucket `marriage-system-bd-files` bound as
  `FILES`. Objects are grouped in folders:
  - `marriages/MSBD-2026-000001/` — **everything for one marriage**: bride & groom photos, all
    attached documents, the Nikah Nama PDF and the certificate PDF. When an application is
    approved, all its objects are **migrated from the office's kazi folder into the marriage
    folder** server-side.
  - `kazis/Kazi-<OfficeName>-<District>/` — the office's **license file and kazi photo**; renamed
    server-side if the office changes its name or district.
  - `persons/` — married-person profile photos.
  Uploads go through `POST /api/files/upload` (multipart: `file`, `purpose` = `license` |
  `person-photo` | `marriage-document` | `kazi-photo`, plus `documentType`/`applicationId` for
  marriage documents); downloads go through `GET /api/files/:key` with per-role authorization
  (owner, owning authority, bride/groom, or admin; **kazi photos are public**). Allowed types:
  PDF/JPEG/PNG/WebP, **max 1 MB per file** (enforced server-side in `functions/api/_lib/files.js`
  via `MAX_FILE_BYTES`, with matching client-side pre-checks).
- Passwords are hashed with PBKDF2-SHA-256 (100k iterations) using Web Crypto; OTP codes use a
  faster SHA-256 hash (appropriate for a 6-digit, 5-minute-lived value) — both dependency-free via
  Web Crypto, no npm packages required. The certificate PDF is generated by a small dependency-free
  PDF writer (`functions/api/_lib/pdf.js`) — ASCII text only (Bengali transliteration expected).
- **Markdown in notices**: bodies support # headings, **bold**, *italic*, `code`, fenced ``` blocks,
  lists, quotes, `---` rules and https links. Rendering is XSS-safe: all HTML in the body is
  escaped before markdown processing (`assets/js/markdown.js`). The admin composer shows a live
  preview as you type.
- **Schema note**: existing databases need the two new tables — re-run
  `npx wrangler d1 execute msb-db --remote --file=./schema.sql` (all statements are
  `CREATE TABLE IF NOT EXISTS`, so it is safe to re-run).
