import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// 1. Firebase project config
const firebaseConfig = {
  apiKey: "AIzaSyBAtCevDa0j0ghSSJdczMQZgSVkPhE620k",
  authDomain: "senior2junior-1e782.firebaseapp.com",
  projectId: "senior2junior-1e782",
  storageBucket: "senior2junior-1e782.firebasestorage.app",
  messagingSenderId: "1089002245998",
  appId: "1:1089002245998:web:502369e15cd53f4b383b7f"
};

// 2. Cloudinary Unsigned Upload details
const CLOUDINARY_CLOUD_NAME = "mqoshhew";
const CLOUDINARY_UPLOAD_PRESET = "senior2junior_unsigned";

// 3. Admin WhatsApp number
const ADMIN_WHATSAPP = "917092153116";
const MAX_PHOTOS = 4;

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const itemsCol = collection(db, "items");

// Basic abuse keyword filter
const BLOCKED_WORDS = ["scam", "fraud", "abuse", "nude", "spam"];

// DOM Elements
const productGrid = document.getElementById("productGrid");
const itemCount = document.getElementById("itemCount");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const categoryChips = document.getElementById("categoryChips");

const sellModal = document.getElementById("sellModal");
const openModalBtn = document.getElementById("openModalBtn");
const heroSellBtn = document.getElementById("heroSellBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const sellForm = document.getElementById("sellForm");
const submitBtn = document.getElementById("submitBtn");

const itemPhotoInput = document.getElementById("itemPhoto");
const photoPreviewWrap = document.getElementById("photoPreviewWrap");

// Detail Modal Elements
const detailModal = document.getElementById("detailModal");
const closeDetailBtn = document.getElementById("closeDetailBtn");
const detailImg = document.getElementById("detailImg");
const prevImgBtn = document.getElementById("prevImgBtn");
const nextImgBtn = document.getElementById("nextImgBtn");
const detailImgCounter = document.getElementById("detailImgCounter");
const detailThumbs = document.getElementById("detailThumbs");
const detailCondition = document.getElementById("detailCondition");
const detailCategory = document.getElementById("detailCategory");
const detailPrice = document.getElementById("detailPrice");
const detailTitle = document.getElementById("detailTitle");
const detailDesc = document.getElementById("detailDesc");
const detailSellerName = document.getElementById("detailSellerName");
const detailSellerMeta = document.getElementById("detailSellerMeta");
const detailWaBtn = document.getElementById("detailWaBtn");
const detailReportBtn = document.getElementById("detailReportBtn");
const detailDeleteBtn = document.getElementById("detailDeleteBtn");

let allItems = [];
let activeCategory = "All";
let selectedFiles = [];
let activeDetailItem = null;
let activeSlideImages = [];
let activeSlideIndex = 0;

// Sell Modal Controls
const openSellModal = () => {
  sellModal.classList.remove("hidden");
  sellModal.setAttribute("aria-hidden", "false");
};

const closeSellModal = () => {
  sellModal.classList.add("hidden");
  sellModal.setAttribute("aria-hidden", "true");
};

openModalBtn.addEventListener("click", openSellModal);
if (heroSellBtn) {
  heroSellBtn.addEventListener("click", openSellModal);
}

closeModalBtn.addEventListener("click", closeSellModal);
sellModal.addEventListener("click", (e) => {
  if (e.target === sellModal) closeSellModal();
});

// Multi-Photo Selection & Thumbnail Preview
function renderPhotoPreviews() {
  if (selectedFiles.length === 0) {
    photoPreviewWrap.innerHTML = "";
    photoPreviewWrap.classList.add("hidden");
    return;
  }

  photoPreviewWrap.classList.remove("hidden");
  photoPreviewWrap.innerHTML = selectedFiles
    .map((file, idx) => {
      const url = URL.createObjectURL(file);
      return `
        <div class="preview-thumb">
          <img src="${url}" alt="Preview ${idx + 1}" />
          <button type="button" class="thumb-remove-btn" data-index="${idx}" aria-label="Remove photo">&times;</button>
          ${idx === 0 ? `<span class="cover-tag">Cover</span>` : ""}
        </div>
      `;
    })
    .join("");
}

itemPhotoInput.addEventListener("change", () => {
  const newFiles = Array.from(itemPhotoInput.files || []);
  for (const file of newFiles) {
    if (selectedFiles.length >= MAX_PHOTOS) {
      alert(`You can upload a maximum of ${MAX_PHOTOS} photos.`);
      break;
    }
    selectedFiles.push(file);
  }
  itemPhotoInput.value = "";
  renderPhotoPreviews();
});

photoPreviewWrap.addEventListener("click", (e) => {
  const btn = e.target.closest(".thumb-remove-btn");
  if (!btn) return;
  const idx = Number(btn.dataset.index);
  selectedFiles.splice(idx, 1);
  renderPhotoPreviews();
});

// Detail Modal & Slider Controls
const closeDetailModal = () => {
  detailModal.classList.add("hidden");
  detailModal.setAttribute("aria-hidden", "true");
  activeDetailItem = null;
};

closeDetailBtn.addEventListener("click", closeDetailModal);
detailModal.addEventListener("click", (e) => {
  if (e.target === detailModal) closeDetailModal();
});

function updateSliderUI() {
  const total = activeSlideImages.length;
  detailImg.src = activeSlideImages[activeSlideIndex] || "";
  detailImgCounter.textContent = `${activeSlideIndex + 1} / ${total}`;

  const showControls = total > 1;
  prevImgBtn.classList.toggle("hidden", !showControls);
  nextImgBtn.classList.toggle("hidden", !showControls);
  detailImgCounter.classList.toggle("hidden", !showControls);
  detailThumbs.classList.toggle("hidden", !showControls);

  if (showControls) {
    detailThumbs.innerHTML = activeSlideImages
      .map(
        (url, idx) => `
          <img
            src="${escapeHtml(url)}"
            data-idx="${idx}"
            class="detail-thumb-item ${idx === activeSlideIndex ? "active" : ""}"
            alt="Thumbnail ${idx + 1}"
          />
        `
      )
      .join("");
  }
}

prevImgBtn.addEventListener("click", () => {
  if (activeSlideImages.length <= 1) return;
  activeSlideIndex =
    (activeSlideIndex - 1 + activeSlideImages.length) % activeSlideImages.length;
  updateSliderUI();
});

nextImgBtn.addEventListener("click", () => {
  if (activeSlideImages.length <= 1) return;
  activeSlideIndex = (activeSlideIndex + 1) % activeSlideImages.length;
  updateSliderUI();
});

detailThumbs.addEventListener("click", (e) => {
  const thumb = e.target.closest(".detail-thumb-item");
  if (!thumb) return;
  activeSlideIndex = Number(thumb.dataset.idx);
  updateSliderUI();
});

function openDetailModal(item) {
  activeDetailItem = item;
  activeSlideImages =
    Array.isArray(item.imageUrls) && item.imageUrls.length > 0
      ? item.imageUrls
      : [item.imageUrl];
  activeSlideIndex = 0;

  const waText = encodeURIComponent(
    `Hi, I saw your "${item.title}" (₹${item.price}) on Senior2Junior. Is it still available?`
  );
  const reportText = encodeURIComponent(
    `Report Listing on Senior2Junior:\nItem ID: ${item.id}\nTitle: ${item.title}\nReason: `
  );

  detailImg.alt = item.title;
  updateSliderUI();

  detailCondition.textContent = item.condition;
  detailCondition.className = `badge ${getBadgeClass(item.condition)}`;
  detailCondition.style.position = "static";
  detailCategory.textContent = item.category;
  detailPrice.textContent = `₹${Number(item.price).toLocaleString("en-IN")}`;
  detailTitle.textContent = item.title;
  detailDesc.textContent = item.desc || "No additional description provided.";
  detailSellerName.textContent = item.sellerName;
  detailSellerMeta.textContent = `${item.dept} • ${item.year}`;
  detailWaBtn.href = `https://wa.me/91${item.phone}?text=${waText}`;
  detailReportBtn.href = `https://wa.me/${ADMIN_WHATSAPP}?text=${reportText}`;

  detailModal.classList.remove("hidden");
  detailModal.setAttribute("aria-hidden", "false");
}

// Delete Listing (Requires matching Roll Number + WhatsApp Number)
detailDeleteBtn.addEventListener("click", async () => {
  if (!activeDetailItem) return;

  const enteredRoll = prompt(
    "To delete this listing, enter the seller's 12-digit Campus Roll Number:"
  );
  if (!enteredRoll) return;

  const enteredPhone = prompt(
    "Now enter the seller's 10-digit WhatsApp Number to confirm:"
  );
  if (!enteredPhone) return;

  if (
    enteredRoll.trim() !== activeDetailItem.rollNumber ||
    enteredPhone.trim() !== activeDetailItem.phone
  ) {
    alert("Roll number or WhatsApp number does not match this listing.");
    return;
  }

  const confirmed = confirm(`Delete "${activeDetailItem.title}" permanently?`);
  if (!confirmed) return;

  try {
    await deleteDoc(doc(db, "items", activeDetailItem.id));
    closeDetailModal();
    alert("Listing deleted.");
  } catch (err) {
    console.error("Delete error:", err);
    alert("Unable to delete listing. Check Firestore delete rules.");
  }
});

// Client-Side Image Compression (Canvas)
async function compressImage(file, maxWidth = 900, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Image compression failed"));
        },
        "image/jpeg",
        quality
      );
    };
    img.onerror = () => reject(new Error("Invalid image file"));
    img.src = url;
  });
}

// Upload Image to Cloudinary
async function uploadToCloudinary(blob) {
  const formData = new FormData();
  formData.append("file", blob);
  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
    { method: "POST", body: formData }
  );

  if (!res.ok) {
    throw new Error("Photo upload failed. Check Cloudinary preset settings.");
  }
  const data = await res.json();
  return data.secure_url;
}

// Abuse Filter Check
function containsBlockedWord(text) {
  const lower = text.toLowerCase();
  return BLOCKED_WORDS.some((word) => lower.includes(word));
}

// Condition Badge Helper
function getBadgeClass(condition) {
  if (condition && condition.startsWith("Brand New")) return "badge-new";
  if (condition && (condition.startsWith("Like New") || condition === "Very Good")) {
    return "badge-like-new";
  }
  return "badge-gently-used";
}

// Safe HTML Escape
function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Render Filtered Cards (with smart search & singular/plural matching)
function renderItems() {
  const term = searchInput.value.trim().toLowerCase();
  const words = term.split(/\s+/).filter(Boolean);

  const filtered = allItems.filter((item) => {
    if (item.status && item.status !== "approved") return false;
    const matchesCat =
      activeCategory === "All" || item.category === activeCategory;

    const searchableText = [
      item.title,
      item.category,
      item.desc,
      item.dept,
      item.sellerName,
      item.condition
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const matchesSearch =
      words.length === 0 ||
      words.every((w) => {
        const singular = w.endsWith("s") && w.length > 3 ? w.slice(0, -1) : w;
        return searchableText.includes(w) || searchableText.includes(singular);
      });

    return matchesCat && matchesSearch;
  });

  itemCount.textContent = `${filtered.length} ${
    filtered.length === 1 ? "item" : "items"
  } available`;

  if (filtered.length === 0) {
    productGrid.innerHTML = "";
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");
  productGrid.innerHTML = filtered
    .map((item) => {
      const photos =
        Array.isArray(item.imageUrls) && item.imageUrls.length > 0
          ? item.imageUrls
          : [item.imageUrl];
      const coverUrl = photos[0];
      const extraCount = photos.length - 1;

      const waText = encodeURIComponent(
        `Hi, I saw your "${item.title}" (₹${item.price}) on Senior2Junior. Is it still available?`
      );
      const reportText = encodeURIComponent(
        `Report Listing on Senior2Junior:\nItem ID: ${item.id}\nTitle: ${item.title}\nReason: `
      );

      return `
        <article class="card card-clickable" data-id="${escapeHtml(item.id)}">
          <div class="card-img-wrap">
            <img
              src="${escapeHtml(coverUrl)}"
              alt="${escapeHtml(item.title)}"
              class="card-img"
              loading="lazy"
            />
            <span class="badge ${getBadgeClass(item.condition)}">
              ${escapeHtml(item.condition)}
            </span>
            ${
              extraCount > 0
                ? `<span class="photo-count-badge">+${extraCount}</span>`
                : ""
            }
          </div>
          <div class="card-body">
            <div class="card-price">₹${Number(item.price).toLocaleString("en-IN")}</div>
            <h3 class="card-title">${escapeHtml(item.title)}</h3>
            ${
              item.desc
                ? `<p class="card-desc">${escapeHtml(item.desc)}</p>`
                : ""
            }
            <p class="card-seller">
              ${escapeHtml(item.sellerName)} • ${escapeHtml(item.dept)} (${escapeHtml(item.year)})
            </p>
            <div class="card-actions">
              <a
                href="https://wa.me/91${escapeHtml(item.phone)}?text=${waText}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-whatsapp"
              >
                Chat on WhatsApp
              </a>
              <a
                href="https://wa.me/${ADMIN_WHATSAPP}?text=${reportText}"
                target="_blank"
                rel="noopener noreferrer"
                class="report-link"
              >
                Report listing
              </a>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

// Open Product Detail Modal when clicking a card
productGrid.addEventListener("click", (e) => {
  if (e.target.closest("a")) return;
  const card = e.target.closest(".card");
  if (!card) return;
  const item = allItems.find((i) => i.id === card.dataset.id);
  if (item) openDetailModal(item);
});

// Real-Time Firestore Listener
const q = query(itemsCol, orderBy("createdAt", "desc"));
onSnapshot(
  q,
  (snapshot) => {
    allItems = snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }));
    renderItems();
  },
  (error) => {
    console.error("Firestore error:", error);
    itemCount.textContent = "Unable to load items. Check Firebase config.";
  }
);

// Search Events (Live filter + Enter key scrolls to results)
searchInput.addEventListener("input", renderItems);
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    renderItems();
    const feedSection = document.getElementById("feedSection");
    if (feedSection) {
      feedSection.scrollIntoView({ behavior: "smooth" });
    }
    searchInput.blur();
  }
});

// Category Filter Events
categoryChips.addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
  chip.classList.add("active");
  activeCategory = chip.dataset.category;
  renderItems();
});

// Form Submit: Validate -> Compress all -> Parallel Upload -> Firestore
sellForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const title = document.getElementById("itemTitle").value.trim();
  const price = Number(document.getElementById("itemPrice").value);
  const category = document.getElementById("itemCategory").value;
  const condition = document.getElementById("itemCondition").value;
  const desc = document.getElementById("itemDesc").value.trim();
  const sellerName = document.getElementById("sellerName").value.trim();
  const rollNumber = document.getElementById("rollNumber").value.trim();
  const year = document.getElementById("sellerYear").value;
  const dept = document.getElementById("sellerDept").value;
  const phone = document.getElementById("sellerPhone").value.trim();

  if (selectedFiles.length === 0) {
    alert("Please upload at least 1 product photo.");
    return;
  }

  if (!/^8100\d{8}$/.test(rollNumber)) {
    alert("Please enter a valid 12-digit Campus Roll Number starting with 8100.");
    return;
  }

  if (!/^\d{10}$/.test(phone)) {
    alert("Please enter a valid 10-digit WhatsApp number.");
    return;
  }

  if (containsBlockedWord(`${title} ${desc} ${sellerName}`)) {
    alert("Your listing contains inappropriate text. Please revise it.");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = `Uploading ${selectedFiles.length} photo${
    selectedFiles.length > 1 ? "s" : ""
  }...`;

  try {
    const imageUrls = await Promise.all(
      selectedFiles.map(async (file) => {
        const blob = await compressImage(file);
        return uploadToCloudinary(blob);
      })
    );

    await addDoc(itemsCol, {
      title,
      price,
      category,
      condition,
      desc,
      sellerName,
      rollNumber,
      year,
      dept,
      phone,
      imageUrl: imageUrls[0], // cover image (backward compatibility)
      imageUrls,
      status: "approved",
      reported: false,
      createdAt: serverTimestamp()
    });

    sellForm.reset();
    selectedFiles = [];
    renderPhotoPreviews();
    closeSellModal();
  } catch (err) {
    console.error("Submit error:", err);
    alert(err.message || "Failed to post item. Please try again.");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Post Item";
  }
});
