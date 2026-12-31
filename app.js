import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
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

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const itemsCol = collection(db, "items");

// Basic abuse keyword filter (expand as needed)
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
const photoPreview = document.getElementById("photoPreview");

// Detail Modal Elements
const detailModal = document.getElementById("detailModal");
const closeDetailBtn = document.getElementById("closeDetailBtn");
const detailImg = document.getElementById("detailImg");
const detailCondition = document.getElementById("detailCondition");
const detailCategory = document.getElementById("detailCategory");
const detailPrice = document.getElementById("detailPrice");
const detailTitle = document.getElementById("detailTitle");
const detailDesc = document.getElementById("detailDesc");
const detailSellerName = document.getElementById("detailSellerName");
const detailSellerMeta = document.getElementById("detailSellerMeta");
const detailWaBtn = document.getElementById("detailWaBtn");
const detailReportBtn = document.getElementById("detailReportBtn");

let allItems = [];
let activeCategory = "All";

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

// Detail Modal Controls
const closeDetailModal = () => {
  detailModal.classList.add("hidden");
  detailModal.setAttribute("aria-hidden", "true");
};

closeDetailBtn.addEventListener("click", closeDetailModal);
detailModal.addEventListener("click", (e) => {
  if (e.target === detailModal) closeDetailModal();
});

function openDetailModal(item) {
  const waText = encodeURIComponent(
    `Hi, I saw your "${item.title}" (₹${item.price}) on Senior2Junior. Is it still available?`
  );
  const reportText = encodeURIComponent(
    `Report Listing on Senior2Junior:\nItem ID: ${item.id}\nTitle: ${item.title}\nReason: `
  );

  detailImg.src = item.imageUrl;
  detailImg.alt = item.title;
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

// Live Photo Preview
itemPhotoInput.addEventListener("change", () => {
  const file = itemPhotoInput.files[0];
  if (!file) {
    photoPreviewWrap.classList.add("hidden");
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    photoPreview.src = e.target.result;
    photoPreviewWrap.classList.remove("hidden");
  };
  reader.readAsDataURL(file);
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

// Render Filtered Cards
function renderItems() {
  const term = searchInput.value.trim().toLowerCase();

  const filtered = allItems.filter((item) => {
    if (item.status && item.status !== "approved") return false;
    const matchesCat =
      activeCategory === "All" || item.category === activeCategory;
    const matchesSearch =
      !term ||
      item.title?.toLowerCase().includes(term) ||
      item.category?.toLowerCase().includes(term) ||
      item.dept?.toLowerCase().includes(term) ||
      item.sellerName?.toLowerCase().includes(term);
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
              src="${escapeHtml(item.imageUrl)}"
              alt="${escapeHtml(item.title)}"
              class="card-img"
              loading="lazy"
            />
            <span class="badge ${getBadgeClass(item.condition)}">
              ${escapeHtml(item.condition)}
            </span>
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

// Open Product Detail Modal when clicking anywhere on a card (except buttons/links)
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
    allItems = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    renderItems();
  },
  (error) => {
    console.error("Firestore error:", error);
    itemCount.textContent = "Unable to load items. Check Firebase config.";
  }
);

// Search & Category Events
searchInput.addEventListener("input", renderItems);

categoryChips.addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
  chip.classList.add("active");
  activeCategory = chip.dataset.category;
  renderItems();
});

// Form Submit: Validate -> Compress -> Cloudinary -> Firestore
sellForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const file = itemPhotoInput.files[0];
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

  if (!file) {
    alert("Please upload a product photo.");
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
  submitBtn.textContent = "Uploading & Posting...";

  try {
    const compressedBlob = await compressImage(file);
    const imageUrl = await uploadToCloudinary(compressedBlob);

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
      imageUrl,
      status: "approved",
      reported: false,
      createdAt: serverTimestamp()
    });

    sellForm.reset();
    photoPreviewWrap.classList.add("hidden");
    closeSellModal();
  } catch (err) {
    console.error("Submit error:", err);
    alert(err.message || "Failed to post item. Please try again.");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Post Item";
  }
});
