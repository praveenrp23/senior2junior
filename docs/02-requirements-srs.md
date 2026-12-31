# Phase 2: Software Requirements Specification (SRS) — Senior2Junior

## 1. Purpose

This document defines the functional and non-functional requirements for **Senior2Junior**, a single-page campus marketplace connecting seniors (sellers) and juniors (buyers) at **UCE BIT Campus, Anna University, Tiruchirappalli**.

## 2. User Roles

* **Buyer (Junior / Student):** Browses listed items, filters/searches for what they need, and contacts the seller directly via WhatsApp to arrange an in-campus exchange.
* **Seller (Senior / Student):** Posts unused or no-longer-needed items for sale and removes listings once sold.
* **Admin (Platform Maintainer):** Moderates listings, manages Firestore rules/security, and (in future phases) verifies manual UPI UTR IDs for site maintenance listing fees.

## 3. Functional Requirements (FR)

### V1 — Core Launch Requirements (Free)

* **FR-01 (Browse Feed):** Display all active item listings in a clean, responsive card grid showing product photo, condition badge, title, price (₹), seller name, department, year, and a **Chat on WhatsApp** button.
* **FR-02 (Search):** Allow students to search listings in real time by item title, category, department, or seller name.
* **FR-03 (Category Filter):** Provide quick-filter chips (`All`, `Books`, `Lab Gear`, `Gadgets`, `Hostel`, `Cycle`) to narrow down listings.
* **FR-04 (Post an Item):** Provide a form/modal allowing sellers to submit:
  * Item Title (required)
  * Price in INR (required, > 0)
  * Category (required — dropdown: `Books`, `Lab Gear`, `Gadgets`, `Hostel`, `Cycle`)
  * Condition (required — dropdown: `New`, `Like New`, `Gently Used`)
  * Seller Name (required)
  * **Roll Number (required)** — must be exactly **12 digits starting with `8100`** (regex: `/^8100\d{8}$/`). Stored for campus verification/accountability; not displayed publicly on cards.
  * **Year (required)** — dropdown: `1st Year`, `2nd Year`, `3rd Year`, `4th Year`
  * **Department (required)** — dropdown: `CSE`, `IT`, `CSE-AIML`, `DS`, `EEE`, `ELC`, `VLSI`, `ECE`, `MECH`, `AUTOMOBILE`, `SMART MANUFACTURING`, `BIOTECH`, `PHARMA`, `CIVIL`, `OTHER`
  * 10-digit WhatsApp Number (required, validated)
  * **Product Photo (required)** — direct upload from phone camera or gallery (`accept="image/*"`, no image URL pasting)
  * Optional Description
* **FR-05 (Direct WhatsApp Connect):** Clicking **Chat on WhatsApp** opens a pre-filled WhatsApp message containing the item title and price so buyer and seller can coordinate an in-campus meeting spot directly.
* **FR-06 (Safety Disclaimer):** Display a clear disclaimer in the footer and posting form stating that Senior2Junior only connects students; buyers and sellers must meet in common campus spots (e.g., Admin Block / Canteen), inspect items thoroughly before paying, and the platform is not responsible for disputes or losses.
* **FR-07 (Instant Publish + Basic Abuse Filter):** During the free V1 launch, new listings publish immediately to avoid user confusion and duplicate submissions. A basic frontend keyword filter blocks obvious abusive text on submit.
* **FR-08 (Report Listing):** Every product card includes a **Report** button so students can flag abusive, fake, or unauthorized phone number listings for immediate admin removal.

### V1.5 / Future Enhancements

* **FR-09 (Mark as Sold / Remove Listing):** Allow sellers to remove their own listing using a 4-digit Seller PIN set during posting (without requiring full account login).
* **FR-10 (Site Maintenance Fee & Pending Approval Flow):** Once user adoption is established, introduce a ₹5–₹10 listing fee strictly for site maintenance:
  * Seller pays via UPI deep link / QR code and enters the 12-digit UTR / Reference ID.
  * Listing is saved with `status: "pending"` and hidden from the public feed.
  * Seller sees their pending ad status locally (`localStorage`) while waiting for admin approval.
  * Admin manually verifies the UTR and updates status to `"approved"` to publish.

## 4. Non-Functional Requirements (NFR)

* **NFR-01 (Mobile-First Usability):** The interface should be optimized for smartphone browsers first, with thumb-friendly buttons, readable hierarchy, and no horizontal overflow.
* **NFR-02 (Performance):** Lightweight static frontend (`HTML`, `CSS`, `Vanilla JS`) with lazy-loaded images and real-time Firestore updates.
* **NFR-03 (Cost Constraint):** Must operate at **₹0/month** during initial launch using free-tier/open-source infrastructure (Vercel + Firebase Firestore Spark plan + Cloudinary free tier).
* **NFR-04 (Data Integrity & Basic Security):** Firestore Security Rules must validate required field types/lengths on create and block unauthorized public updates/deletes.
* **NFR-05 (Reliability & Feedback):** Show clear UI states for loading items, empty search results, form submission progress (`Uploading & Posting...`), and error handling.
* **NFR-06 (Abuse Prevention & Accountability):** Raw seller phone numbers and roll numbers are kept out of public card text (phone behind the WhatsApp button; roll number stored for admin accountability). Google Sign-In authentication is planned for V2 accountability.
* **NFR-07 (Image Storage & Compression):** Uploaded photos are compressed client-side before uploading to external free-tier storage (Cloudinary) so pages load fast on mobile data and stay within free limits.

## 5. Exchange & Boundary Rules

* **Direct In-Campus Exchange Only:** Buyers and sellers meet inside campus to inspect and exchange items and payment directly. The platform does not handle payments between students, delivery, or logistics.