# Phase 3: System & UI/UX Design — Senior2Junior

## 1. System Architecture

Senior2Junior uses a lightweight, zero-cost, serverless architecture optimized for mobile browsers at UCE BIT Campus.

```text
[Student Mobile/Desktop Browser]
   │  (HTML5, CSS3, Vanilla JS)
   ├── 1. Mandatory Photo Upload (Client-side compress) ──► [Cloudinary Free Tier]
   │                                                               │
   │  ◄────────── Returns `secure_url` ────────────────────────────┘
   │
   ├── 2. Save / Fetch Listings (Real-time `onSnapshot`) ──► [Firebase Firestore]
   │                                                           (Collection: `items`)
   └── 3. Hosted & Auto-Deployed via GitHub ───────────────► [Vercel]
```

* **Hosting:** Vercel (Static site, auto-deployed from GitHub `main` branch).
* **Database:** Firebase Firestore (NoSQL, Spark Free Plan, region `asia-south1`).
* **Image Storage:** Cloudinary (Unsigned Upload Preset; stores compressed product photos and returns HTTPS URLs so Firestore free storage stays lightweight).
* **Communication:** Direct WhatsApp deep links (`https://wa.me/91<phone>?text=...`).

## 2. Firestore Database Schema

Collection: **`items`**

| Field Name | Type | Required (V1) | Description |
| :--- | :--- | :--- | :--- |
| `title` | `string` | Yes | Short item name (e.g., `Casio fx-991EX Calculator`) |
| `price` | `number` | Yes | Price in INR (> 0) |
| `category` | `string` | Yes | `Books`, `Lab Gear`, `Gadgets`, `Hostel`, `Cycle` |
| `condition` | `string` | Yes | `New`, `Like New`, `Gently Used` |
| `sellerName` | `string` | Yes | Seller's name (e.g., `Karthik R`) |
| `rollNumber` | `string` | Yes | 12-digit UCE BIT Campus roll number starting with `8100` (not shown publicly) |
| `year` | `string` | Yes | `1st Year`, `2nd Year`, `3rd Year`, `4th Year` |
| `dept` | `string` | Yes | `CSE`, `IT`, `CSE-AIML`, `DS`, `EEE`, `ELC`, `VLSI`, `ECE`, `MECH`, `AUTOMOBILE`, `SMART MANUFACTURING`, `BIOTECH`, `PHARMA`, `CIVIL`, `OTHER` |
| `phone` | `string` | Yes | 10-digit WhatsApp number (used behind button only, not raw text) |
| `imageUrl` | `string` | Yes | Cloudinary HTTPS URL from direct camera/gallery upload |
| `desc` | `string` | No | Optional short details about the item |
| `status` | `string` | Yes | Default `"approved"` in V1 free launch (`"pending"` / `"sold"` in V1.5/V2) |
| `reported` | `boolean` | Yes | Default `false`; flagged if a student reports the listing |
| `createdAt` | `timestamp` | Yes | `serverTimestamp()` for newest-first sorting |

*Planned V1.5/V2 Fields:* `deletePin` (4-digit hash/PIN for Mark as Sold), `utr` (12-digit UPI Ref ID for site maintenance fee verification).

## 3. Core User Flows

### A. Posting an Item (Mandatory Photo Flow)

1. Seller clicks **`+ Sell Item`** → Modal opens.
2. Seller selects photo via phone camera or gallery (`<input type="file" accept="image/*" required>`).
3. Client-side JS previews image and compresses it before upload.
4. Seller fills Title, Price, Category, Condition, Seller Name, 12-digit Roll Number (`8100XXXXXXXX`), Year, Department, 10-digit WhatsApp Number, and optional Description.
5. Frontend validates inputs (including `/^8100\d{8}$/` roll number regex) and runs the basic abusive keyword filter.
6. On submit (`Uploading & Posting...`):
   * Photo uploads to Cloudinary → returns `secure_url`.
   * Listing document is saved to Firestore `items` collection with `imageUrl: secure_url`.
   * Instant publish shows the item live in the feed.

### B. Connecting for Direct In-Campus Exchange

1. Buyer browses, searches, or taps a category chip.
2. Buyer taps **`Chat on WhatsApp`** on a card.
3. WhatsApp opens with a pre-filled message (`"Hi, I saw your <title> (₹<price>) on Senior2Junior. Is it still available?"`).
4. Both students agree on a common campus spot (e.g., Admin Block / Canteen), inspect the item, and exchange directly.

### C. Reporting a Listing

1. Student taps the small **`Report`** link on a card.
2. Opens a pre-filled report message to the admin WhatsApp (with Item ID & Title) so abusive/fake/unauthorized phone number posts can be removed immediately.

## 4. UI/UX Design System

### Design Direction

Clean, mobile-first, **Minimal Student-Friendly** aesthetic (inspired by modern campus/e-commerce apps — high readability in daylight, generous whitespace, rounded cards).

### 60-30-10 Color Palette

* **60% Background (Neutral):** `#F8FAFC` (Soft light gray)
* **30% Surface & Text:** `#FFFFFF` (Pure white cards), `#0F172A` (Dark slate primary text), `#64748B` (Muted secondary text)
* **10% Accents:**
  * Brand Primary: `#2563EB` (Royal Blue — `+ Sell Item`, active category chip, links)
  * Action Primary: `#16A34A` (WhatsApp Green — `Chat on WhatsApp` button)
  * Condition Badges: Emerald (`New`), Blue (`Like New`), Amber (`Gently Used`)
  * Alert / Report: `#DC2626` (Muted red on hover)

### Typography

* **Font Family:** `Inter` or `Plus Jakarta Sans` (Google Fonts)
* **Hierarchy:**
  * Price: `1.25rem` (`20px`), Bold (`700`)
  * Card Title: `1rem` (`16px`), Semi-bold (`600`)
  * Seller / Meta Info: `0.85rem` (`13.6px`), Regular (`400`)
  * Badges & Buttons: `0.875rem` (`14px`), Semi-bold (`600`)

### Layout & Spacing Rules

* **Navbar:** Sticky top bar (`height: 60px`), Brand logo on left, **`+ Sell Item`** button on right.
* **Search & Filters:** Full-width rounded search bar, horizontally scrollable category chips below (`All`, `Books`, `Lab Gear`, `Gadgets`, `Hostel`, `Cycle`).
* **Product Grid:**
  * Mobile (`< 640px`): 1 column (or compact 2-column grid with `12px` gap)
  * Tablet (`640px – 1024px`): 2–3 columns
  * Desktop (`> 1024px`): 4 columns (`repeat(auto-fill, minmax(260px, 1fr))`, `gap: 20px`)
* **Card Consistency:**
  * Fixed photo ratio: `aspect-ratio: 4 / 3`, `object-fit: cover`
  * Consistent card padding (`14px – 16px`), `border-radius: 12px`, subtle border (`1px solid #E2E8F0`)
  * `margin-top: auto` on WhatsApp button so all buttons align evenly across rows.

## 5. Screens / Views

1. **Marketplace Feed (Home):** Sticky Navbar, Search Bar, Category Chips, Product Card Grid, Loading/Empty States, Safety Disclaimer Footer.
2. **Post an Item Modal:** Scrollable overlay with Camera/Gallery Photo Picker + Preview, validated input fields, short safety note, and Submit button with loading state.