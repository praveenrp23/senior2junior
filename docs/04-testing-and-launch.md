# Phase 5 & 6: Testing, Security Rules & Launch Checklist

## 1. End-to-End QA Test Cases

| ID | Feature | Test Action | Expected Result | Status |
| --- | --- | --- | --- | --- |
| TC-01 | Multi-Photo Upload | Select 2–4 photos and post an item | Compresses images, uploads to Cloudinary, shows `+N` badge on card and slider in detail modal | Pending |
| TC-02 | Max Photo Limit | Try selecting 5+ photos | Blocks photos beyond 4 with an alert | Pending |
| TC-03 | Roll Number Validation | Enter roll number not starting with `8100` or < 12 digits | Form blocks submission | Pending |
| TC-04 | WhatsApp Validation | Enter 9-digit phone number | Form blocks submission | Pending |
| TC-05 | Smart Search | Type `book` or `books` and press `Enter` | Matches `Books & Notes`, closes mobile keyboard, scrolls smoothly to `#feedSection` | Pending |
| TC-06 | Category Filter | Tap `Lab Gear & Aprons`, `Hostel Essentials`, etc. | Filters grid accurately and updates item count | Pending |
| TC-07 | Detail Modal & Scroll | Tap any card on desktop and mobile | Opens scrollable modal showing full image slider, description, seller dept/year, and WhatsApp button | Pending |
| TC-08 | Mobile Grid Layout | View 2-column grid on mobile | `Chat on WhatsApp` button fits cleanly without text clipping | Pending |
| TC-09 | Delete Listing (Negative) | Enter wrong roll number or phone number | Rejects deletion with alert | Pending |
| TC-10 | Delete Listing (Positive) | Enter matching roll number + WhatsApp number | Deletes document from Firestore and removes card in real time | Pending |
| TC-11 | Report Listing | Tap `Report listing` on a card or modal | Opens WhatsApp pre-filled with Item ID and Title | Pending |

## 2. Firestore Security Rules Verification

* `allow read: if true;` — Public campus feed enabled.
* `allow create` — Validates `title`, `price > 0`, `rollNumber` (`^8100[0-9]{8}$`), `phone` (`^[0-9]{10}$`), `imageUrl`, `imageUrls` (list of 1–4 items), and `status == 'approved'`.
* `allow update: if false;` — Public edits blocked.
* `allow delete: if true;` — Protected at the app layer by matching Roll Number + WhatsApp Number (V2 roadmap: migrate to Firebase Auth for server-side owner-only delete).

## 3. Soft Launch Plan

1. Push final build and verify Vercel auto-deploy.
2. Test live URL with 2–3 trusted peers using sample listings.
3. Fix any UI/UX bugs surfaced during testing.
4. Remove test documents from Firestore before opening to campus.