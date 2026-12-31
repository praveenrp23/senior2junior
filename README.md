# Senior2Junior — Campus Student Marketplace

An independent, student-to-student marketplace that connects **seniors** selling unused books, calculators, lab gear, drafters, hostel essentials, and cycles with **juniors** looking for them at lower prices.

> **No delivery or logistics.** Senior2Junior only connects student buyers and sellers so they can meet on campus, inspect items in person, and exchange directly.

## Key Features

* **Multi-Photo Listings (1–4 images):** Client-side Canvas compression with parallel uploads to Cloudinary, cover badge, and a swipe/thumbnail slider inside the product detail modal.
* **Smart Search & Filters:** Live search across title, description, category, department, seller name, and condition (with singular/plural matching and `Enter`-to-scroll).
* **Expanded Categories & Conditions:** 9 campus-specific categories and 5 clear condition grades.
* **Campus Accountability:** Enforces a 12-digit campus roll number (`8100XXXXXXXX`) and 10-digit WhatsApp number. Roll numbers are never displayed publicly.
* **Direct WhatsApp Handoff:** Pre-filled `wa.me` chat link hides the raw phone number behind a clean button, plus a one-tap **Report listing** link to the admin.
* **Self-Serve Listing Deletion:** Sellers can delete their own listing directly from the detail modal by confirming both their roll number and WhatsApp number.
* **Mobile-First Pinterest-Inspired UI:** Cream, white, terracotta, and warm yellow palette built around the custom `senior2junior-logo.svg`.

## Tech Stack

* **Frontend:** Static HTML5, CSS3, Vanilla JavaScript (ES Modules)
* **Database:** Firebase Firestore (real-time `onSnapshot` feed + security rules)
* **Media Storage:** Cloudinary (unsigned upload preset with client-side JPEG compression)
* **Hosting:** Vercel (auto-deployed from GitHub)

## Project Structure

```text
senior2junior/
├── index.html                  # Main layout, modals & semantic markup
├── style.css                   # Theme tokens, responsive grid & slider styles
├── app.js                      # Firebase, Cloudinary, search & delete logic
├── senior2junior-logo.svg      # Brand logo & favicon
├── docs/
│   ├── 01-planning-and-feasibility.md
│   ├── 02-requirements-srs.md
│   ├── 03-system-and-ui-design.md
│   └── 04-testing-and-launch.md
└── README.md
```

## Campus Safety Disclaimer

Senior2Junior is an independent student-run platform and is not officially affiliated with any institution. Please meet in common, well-lit campus areas, inspect items thoroughly before paying, and exchange directly.

---

Built by students, for students.